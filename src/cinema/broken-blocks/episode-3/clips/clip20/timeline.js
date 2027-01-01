import { sequence } from '../../../../cineShots.js';

// Clip 20 (III.5 The Rout Across the Heron, second part; the full order, builder E, 2026-12-20). The dragon away over the Heron; Chu split from above; on the waterline Haldor off his horse, a parry,
// the Emperor's crimson standard set in the mud at the water's edge, Vira's lead boat off it on the water; the drummer's strokes failing; Vira's fury and the retreat; Chu into the shallows and away in the boats; Bors over his man; the
// coalition's roar. Every length is in frames.
//   ep3-chu-retreat 4.47 s: "Back to the boats!" 0.00-0.80; "Pull back across the river—" 1.20-2.60; "FALL BACK TO FENWALL!" 3.10-4.40
//   ep3-coalition-roar 5.82 s: "HONOR THE EMPEROR!" 0.10-2.40; "VICTORY AT REEDFORD!" 3.40-5.40
export const FPS = 30;
//            name      frames   (B-24, 2026-12-21: `split` gives its last 1.2 s to `castoff`, Vira rowed off the spit as her host breaks; every other cut, line and cue stays where it was)
export const parts = [
  ['away', 39], ['follow', 51], ['split', 45], ['castoff', 36], ['off', 84], ['parry', 63], ['standard', 111], ['drums', 81], ['vira', 50], ['viraStd', 45], ['viraB', 52],
  ['runners', 60], ['aboard', 30], ['row', 96], ['last', 84], ['roarA', 96], ['roarB', 90],
];
export const SHOTS = sequence(0, parts.map(([name, frames]) => ({ name, scene: 'battle', frames })), { fps: FPS });
export const CUT = SHOTS.map(s => ({ ...s, id: s.name }));
export const END = SHOTS.end, FRAMES = Math.round(END * FPS);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
// The battle's second: the alliance-rush test's battle ends at 38 (clip 18's last frame was 37.97); from there the clip runs its own rout on the test's copies (clip20.js ROUT), on the clip's clock.
export const S_BATTLE = 38;
export const E = {
  LIFT: S.away + .15,                   // the dragon's first heave off the meadow
  ROUT: S.away + .4,                    // Chu's men begin to run for the river (each his own start, up to 1.6 s later)
  ARRIVE: S.off + .2,                   // Haldor's horse on the spit, pulling up
  CUT1: S.parry + .6,                   // the first blow of MAGIC_VFX `duel` (a diagonal on an upright blade) lands (clip20.js lays the test's duel so)
  THROW: S.parry + 1.3,                 // the Chu man is thrown back
  CRUN: S.parry + 1.75,                 // and runs for the boats
  DIVE: S.parry + 3.76,                 // he has leapt off the spit (3.0 s after the shot's first frame) and meets the water, two metres down (clip20.js C_IN)
  GIVE: S.standard + 1.5,               // the bearer holds the standard out
  TAKE: S.standard + 2.0,               // Haldor's left hand closes on the pole
  PLANT: S.standard + 3.0,              // its foot goes into the mud
  // the drummer's strokes on a .5 s beat from S.drums + .15: two full, then three failing, each seen in the shot (DRUMMING S10-S11: flat, weak, then late)
  FLAT: S.drums + 1.15, WEAK: S.drums + 1.65, LATE: S.drums + 2.4,
  DOUBT: S.standard + 3.1,              // Vira sees the standard go into the mud across the water from her boat (she is in doubt from here: it is the cause of `vira`)
  V: S.vira + .45,                      // ep3-chu-retreat begins (the first 0.45 s of `vira` is her doubt; the fury is on the first word)
  STOP: S.vira + .6,                    // the drums break off on her first word
  PUSH: S.row + .25,                    // the runners' boat pushes off; Vira's and her shamans' are under way before the cut to `row` (every boat's own start is in clip20/rout.js FLEET)
  ROAR: S.roarA + .3,                   // ep3-coalition-roar begins; the swords go up from 0.15 s before, each man his own time
};
const phr = (at, en, zh) => ({ at, en, zh });
export const LINES = [
  { id: 'ep3-chu-retreat', who: 'vira', face: 'vira', start: E.V, en: 'Back to the boats! Pull back across the river\u2014FALL BACK TO FENWALL!', zh: '上船！全军渡河撤退——退守方城！',
    parts: [phr(0, 'Back to the boats!', '上船！'), phr(1.2, 'Pull back across the river\u2014FALL BACK TO FENWALL!', '全军渡河撤退——退守方城！')] },
  { id: 'ep3-coalition-roar', who: 'coalition', face: null, start: E.ROAR, en: 'HONOR THE EMPEROR! VICTORY AT REEDFORD!', zh: '尊王攘夷！召陵大捷！',
    parts: [phr(0, 'HONOR THE EMPEROR!', '尊王攘夷！'), phr(3.4, 'VICTORY AT REEDFORD!', '召陵大捷！')] },
];
