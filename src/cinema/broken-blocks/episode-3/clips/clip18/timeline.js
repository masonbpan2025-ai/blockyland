import { sequence } from '../../../../cineShots.js';

// Clip 18 (III.4 The Hammer of the Five Realms, second half; the full order, 2026-12-19; round 02 2026-12-20). On the left flank Corin flourishes his sword and levels it at Chu's flank (the
// body-acting test's S2 order) and Luvale's wall answers it board by board, a 9-frame flash of Luvale's wall locking at Longspoon, and he and Duke Lucian lead Luvale's shield wall at a run into
// Chu's north end (the magic-vfx test's S16 `march` lens, its S15 `thin` big view as the hosts close, then the crash on the ground, the alliance-rush test's `meet` lens). On the right flank
// Haldor's horse rears at the dragon's roar (the horse-riding test's S5 `rear` lens on the alliance-rush test's own rear, 30.62), he lifts his golden sword and levels it, "Five banners—";
// five 9-frame flashes of the five banners held high on the ridge; "ONE WILL!" as four of his men run past him at the dragon (the alliance-rush test's Act VI `end`); then at the head of the
// wedge (the camera-shots test's S4 low hero; the magic-vfx test's S17 `horse`, S18 `above`, S19 `atlens`). Every length is in frames.
// Round 02 (both reviews: no subtitle runs on into the next shot): each line is cut, at its own silences, into one voice per shot (voices.js: slices, new ids, nothing re-recorded):
//   ep3-luvale-lock-a 1.92 s "Close the wall, Luvale!" (speech 0.05-1.80) | ep3-luvale-lock-b 2.98 s "Show Chu what a northern wall feels like!" (0.08-2.90)
//   ep3-reed-charge-a 1.55 s "Five banners—" (0.10-1.40) | -one 1.38 s "ONE WILL!" (0.10-1.30) | -sweep 2.04 s "Sweep them back into the Heron!" (0.07-1.97) | -go 1.18 s "CHARGE!" (0.08-1.14)
// Each voice ends before its shot's cut (story.subsEndAtCut ends its subtitle on the cut).
export const FPS = 30;
//            name      frames  kind: 'left' (Luvale's wall, the battle at its own second), 'pocket' (Longspoon), 'ar' (the alliance-rush test's piece), 'ridge' (the banners), 'wedge'
export const parts = [
  ['corin', 100, 'left'], ['flashL', 9, 'pocket'], ['march', 96, 'left'], ['flank', 26, 'left'], ['sight', 22, 'left'], ['crash', 30, 'left'],   // (B-18: `sight`, Chu sees the wall coming, cut from flank's end)
  ['rear', 51, 'ar'], ['end1', 70, 'ar'],
  ['ban0', 9, 'ridge'], ['ban1', 9, 'ridge'], ['ban2', 9, 'ridge'], ['ban3', 9, 'ridge'], ['ban4', 9, 'ridge'],
  ['end2', 45, 'ar'],
  ['hero', 66, 'wedge'], ['horse', 48, 'wedge'], ['above', 36, 'wedge'], ['atlens', 51, 'wedge'],
];
export const SHOTS = sequence(0, parts.map(([name, frames]) => ({ name, scene: 'battle', frames, ...(name.startsWith('ban') ? { flash: true } : {}) })), { fps: FPS });
export const CUT = SHOTS.map((s, i) => ({ ...s, id: s.name, kind: parts[i][2] }));
export const END = SHOTS.end, FRAMES = Math.round(END * FPS);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
// The battle's second (the alliance-rush test's clock, as clips 13-17 keep it). Clip 17 ended at 34.1 with the hoglin thrown; the two flanks are told one after the other, each from where it
// starts: the left flank from 28.6 (its crash ends at 37.93, inside the battle the test plays, which ends at 38), the right flank from the dragon's roar (30.4) again.
export const SB = {
  left: t => 29.5 + 223 / 30 + (t - S.crash),            // corin, flashL, march, flank, crash (the crash's first frame at 36.93, as in round 01: clip 17's W0 unchanged)
  rear: t => 30.3 + (t - S.rear),                       // the rear at 30.62 (up 9 frames, held 16, down 7)
  end1: t => 33.45 + (t - S.end1),                      // the sword up at 33.6, levelled 34.25-34.55; the four go at 34.42-34.63
  end2: t => 34.9 + (t - S.end2),    // (round 02: 0.88 s before end1's last second, after the 1.5 s of flashes: the four at the run through the whole shot, and Haldor not yet under the dragon's wing (d10))                      // on from end1 (the flashes are held out of the battle's clock): the four running at the dragon
  wedge: t => 36.25 + .25 * (t - S.hero),               // the far battle behind the wedge, slowed (it ends at 38: 37.93 on the last frame)
};
export const E = {
  RAISE: S.corin + .7,                  // the body-acting test's order: the sword swung up (T_RAISE = AT.command + .7), into both hands 13 frames on, levelled 12 frames after that
  LU: S.corin + 1.41,                   // "Close the wall, Luvale!" on the levelled sword (1.45-3.20, inside the shot)
  GO: S.flashL + .06,                   // the wall goes (the run's first step, in the flash)
  HIT: S.crash + 4 / 30,                // the wall's first file reaches Chu's north end (4 frames into the ground shot; the others as their lanes are deeper)
  CH: S.end1 + .77,                     // "Five banners—" on the levelled sword (34.25 = film S.end1 + .8)
  ONE: S.end2 + .1,                     // "ONE WILL!" (0.20-1.40 into end2, which is 1.5 s)
  SWEEP: S.hero + .1,                   // "Sweep them back into the Heron!" (the word "Sweep" at S.hero + .17; the line ends at S.hero + 2.07 of 2.2)
  GOL: S.horse + .37,                   // "CHARGE!" at S.horse + .45 (ends at S.horse + 1.51 of 1.6)
  PUSH: S.horse + .45 + 1 / 30,         // the wedge pushes off on "CHARGE!", from standing
};
const phr = (at, en, zh) => ({ at, en, zh });
const L = (id, who, start, en, zh) => ({ id, who, face: who === 'corin' ? 'corin' : 'haldor', start, en, zh, parts: [phr(0, en, zh)] });
export const LINES = [
  L('ep3-luvale-lock-a', 'corin', E.LU, 'Close the wall, Luvale!', '鲁军盾墙——合拢！'),
  L('ep3-luvale-lock-b', 'corin', S.march + .12, 'Show Chu what a northern wall feels like!', '让楚国尝尝北方铁壁的滋味！'),
  L('ep3-reed-charge-a', 'haldorYoung', E.CH, 'Five banners\u2014', '五国联军——'),
  L('ep3-reed-charge-one', 'haldorYoung', E.ONE, 'ONE WILL!', '万众一心！'),
  L('ep3-reed-charge-sweep', 'haldorYoung', E.SWEEP, 'Sweep them back into the Heron!', '把楚军赶回汉水！'),
  L('ep3-reed-charge-go', 'haldorYoung', E.GOL, 'CHARGE!', '冲锋！'),
];
