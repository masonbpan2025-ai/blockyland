import { sequence } from '../../../../cineShots.js';
import { PT } from '../clip12/battle.js';

// Clip 16 (III.6, the tracks and the banners; the re-made Battle of Longspoon, 2026-12-12): the shots, the times of what happens, the lines.
// The battle is clip12/battle.js, one record for clips 12-16; this clip is its seconds 96 (the rout) to 138 (its end), and the film runs with the battle from its first frame to its last:
// battle time = 96 + film time, no second cut out and none shown twice. The horn (PT.horn, 128) is the film's 32.0. The plan is clips/clip16/ANNOTATED_STORY.md.
//   0.0-2.6    cling   Haldor on his galloping horse's neck, far ahead of his host; Bors behind him, looking back
//   2.6-5.2    flee    Qi's riders at the lens: five bearers throw their azure banners down as they gallop
//   5.2-7.4    banner  the last man of Qi's foot flings his banner down in the dirt at the lens and runs on
//   7.4-9.3    halt    Lucian and Corin come through the wall's opened middle and pull up at the mud's edge, hooves skidding: lu-chase (from 7.33, 4.16 s; its first word is at 7.62)
//   9.3-11.5   whip    the whip thrown up on "Sound the chase"; it comes down for the signal
//   11.5-12.6  catch   Corin's hand closes on the Duke's wrist: "Wait!" (co-tracks1 from 11.62, 9.61 s)
//   12.6-14.5  giant   "Qi is a giant": Corin, his hand still on the wrist; he lets go
//   14.5-18.1  down    he rides a few paces on, swings down from the moving horse into the mud, and kneels
//   18.1-19.6  prints  from above, the prints crossing each other before his knee: "Look at their tracks:"
//   19.6-21.3  tracks  his face over them, then up at the Duke: "crisscrossing in total panic!"
//   21.3-22.9  rise    he rises and goes back to his horse's side
//   22.9-24.1  luwatch the Duke watches him up into the saddle (the mount is behind this cut: the kit mounts a horse of 1.68 only from a step of 0.49 m, and the field has none)
//   24.1-26.4  scan    standing in his stirrups, a hand over his eyes: co-tracks2 (from 24.75, 6.6 s) "Look at their banners:"
//   26.4-28.2  pov     what he sees: the azure banners lying in the dirt 15-45 m before him, the plain empty to Qi's dust: "drooping in the dirt!"
//   28.2-32.0  pursue  "Now we pursue, drive them out of Luvale!": the Duke's whip goes up again, unhindered
//   32.0-34.6  horn    Luvale's horn (the battle's 128): the host breaks into its run, the two horses spring away
//   34.6-35.8  hooves  (B-28, HORSE_RIDING V under4) on the ground at the banner the last man flung: Luvale's riders gallop over it, the hooves print the cloth
//   35.8-38.2  charge  with the two riders at the gallop, the host behind them; they pull up at x 100 (the record's, battle change 2)
//   38.2-42.0  dirt    at the ground, by the banner the last man flung down in `banner`: the reserves, then the wall, pour over it (the two stand at x 100 beyond the lens)
export const FPS = 30;
const fr = t => Math.round(t * FPS);
export const BT = 96;                                             // the battle's time at the film's 0
export const TAKE = { lu: 4.159, co1: 9.61, co2: 6.6 };           // public/cinema-broken-e2/audio/manifest.json
const parts = [['cling', 2.6], ['flee', 2.6], ['banner', 2.2], ['halt', 1.9], ['whip', 2.2], ['catch', 1.1], ['giant', 1.9], ['down', 3.6], ['prints', 1.5], ['tracks', 1.7], ['rise', 1.6], ['luwatch', 1.2], ['scan', 2.3], ['pov', 1.8], ['pursue', 3.8],
  ['horn', 2.6], ['hooves', 1.2], ['charge', 2.4], ['dirt', 3.8]];
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: 'keep', frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
export const shotAt = t => SHOTS.findLast(s => t >= s.at - 1e-6) ?? SHOTS[0];
const LU = 7.33, CO1 = 11.62, CO2 = 24.75;                          // the three takes
if (Math.abs(END - (PT.end - BT)) > 1e-6) throw new Error(`clip 16: the film is ${END} s, the battle's window ${PT.end - BT}`);
export const E = {
  LU, CO1, CO2, HORN: PT.horn - BT,
  // ---- the banners thrown down (battle time: the rider bearers of the second line while `flee` looks at them, the last man of the foot at the lens in `banner`)
  LOW_AT: 102.0, FLEE: { a: 98.8, b: 99.05, c: 99.35, d: 99.85 }, FALL: .46,      // (FLEE: four throws; battle change 2 has four bearers of the second line in the saddle at 96)
  // ---- the halt: the two pull up (the hind hooves slide), the whip goes up on "Sound the chase", is pumped on "wipe", and comes down for the signal into Corin's hand
  SKID_LU: [8.1, 8.6], SKID_CO: [8.4, 8.9], WHIP: LU + 1.72, PUMP: LU + 3.2, CATCH: CO1 + .02, REACH: CO1 - .36, LET_GO: 14.3,
  // ---- Corin rides on, swings down (the quick dismount's own times are read from the kit in clip16.js), kneels; then up again
  GO: 14.55, OFF: 15.15, LU_WALK: [18.2, 20.4],      // (LU_WALK: the Duke walks his horse up behind the kneeling man while the lens is on the prints; walked in `down`, his head went out of its top)
   RISE: 21.3, BACK: 22.9, STAND: 24.15, SHADE: 24.3, SHADE_DOWN: 27.9,
  // ---- "Now we pursue": the whip up again, then the horn
  WHIP2: CO2 + 4.95,
};
export const LINES = [
  { id: 'lu-chase', who: 'lucian', face: 'lucian', start: LU, en: "They're running! Sound the chase—let's wipe them out!",
    parts: [{ at: 0, en: "They're running!", zh: '齐军溃逃了！' }, { at: 1.8, en: "Sound the chase—let's wipe them out!", zh: '快追——乘胜全歼！' }] },
  { id: 'co-tracks1', who: 'corin', face: 'corin', start: CO1, en: 'Wait! Qi is a giant—I feared a fake retreat and an ambush. Look at their tracks: crisscrossing in total panic!',
    parts: [{ at: 0, en: 'Wait!', zh: '且慢！' }, { at: 1.6, en: 'Qi is a giant—', zh: '大国难测，' }, { at: 3.5, en: 'I feared a fake retreat and an ambush.', zh: '惧有伏焉。' }, { at: 6.65, en: 'Look at their tracks: crisscrossing in total panic!', zh: '吾视其辙乱——' }] },
  { id: 'co-tracks2', who: 'corin', face: 'corin', start: CO2, en: 'Look at their banners: drooping in the dirt! Now we pursue—drive them out of Luvale!',
    parts: [{ at: 0, en: 'Look at their banners: drooping in the dirt!', zh: '望其旗靡，故逐之！' }, { at: 3.7, en: 'Now we pursue—drive them out of Luvale!', zh: '全军追击——把齐军彻底赶出鲁境！' }] },
];
// ---- what the kit's own plan gives (the quick dismount): read from the built page (window.pilot.debug.kit) and written here, so the sound's cues are the picture's frames; UP: the mount, heard behind the cut to the Duke
export const KIT = { LAND: 16.36, STEPS: 16.5, KNEE: 18.05, HAND: 18.35, UP: 23.4, SEATED: 23.95 };
