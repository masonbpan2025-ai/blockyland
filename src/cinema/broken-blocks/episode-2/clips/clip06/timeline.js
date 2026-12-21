import { sequence } from '../../../../cineShots.js';

// Clip 6 (I.5, "The Great Race"), the speed process, 2026-12-10: the shots, the times of what happens, the lines.
export const FPS = 30;
const fr = t => Math.round(t * FPS);
// the takes' lengths (public/cinema-broken-e2/audio/manifest.json): cr-cry 6.06, lu-escort 8.43, ba-ride 5.53
export const TAKE = { cr: 6.06, lu: 8.43, ba: 5.53 };
const parts = [
  ['gate', 1.4], ['thr', .3], ['charge', 1.3], ['courier', 3.5],   // (thr, 2026-12-15: the pocket kit's flash of the crown on the empty throne on '...EMPTY!' (cr-cry's take 1.08-1.4 s: the film's 1.48-1.8), 9 frames out of charge's start)
       // Goldport: the two couriers burst out of the front gate (HORSE_RIDING S5 `start`, then `charge` ahead of them: the skills fix, 2026-12-14) and part; the near one, shouting
  ['drums', 2.0],                                        // Luvale's drum corps at the gate beats the march as the column files out (B-28, 2026-12-14: DRUMMING S5; clip06/drums.js)
  ['luWide', 4.0], ['esc1', 4.4], ['esc2', 4.5],         // Luvale's column on the highway; Lucian beside Jasper (lu-escort), then from the donkey's side
  ['jWide', 2.0], ['hooves', 1.5], ['ride1', 3.6], ['ride2', 3.0],        // Jura's gorge: Haldor and Bors at the gallop (ba-ride)
];
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: 'keep', frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));

export const E = {
  CR: .4,                  // the couriers' cry starts (to 6.46)
  LU: S.esc1 + .3,         // lu-escort starts (to 19.43)
  BA: S.jWide + .4,        // ba-ride starts (to 25.83)
  GATE: 1.0,               // the couriers pass the gate's line
  V_COURIER: 15, V_RACE: 16, V_WALK: 1.9,   // metres a second: the gallop of the couriers, of Jura's pair; the column's walk
};
// the captions (rule 16; CONTINUITY.md 7, 2026-12-15): each important person and place on the first clear shot, 2.5-4 s, never across a subtitle change
export const LABELS = [
  { from: 6.55, to: 9.5, text: "Luvale · the city gate  /  鲁国 · 城门" },
  { from: 12.85, to: 15.85, text: "Lucian, Duke of Luvale  /  鲁庄公" },
  { from: 21.85, to: 24.85, text: "Jura · the red-clay road  /  莒国 · 赤土峡道" },
];
export const LINES = [
  { id: 'cr-cry', who: 'courier', face: 'courier0', start: E.CR, en: "The throne is empty! Whichever prince reaches Goldport's gate first becomes Duke of Qi!", zh: '齐国无君！哪位公子先到临淄城门，谁便是齐国新君！' },
  { id: 'lu-escort', who: 'lucian', face: 'lucian', start: E.LU, en: "Relax, Prince Jasper. Once Luvale's army puts you on Qi's throne, Goldport will owe us everything.", zh: '放心吧，公子纠。等鲁国大军把您送上齐国宝座，临淄往后就全听鲁国的了。' },
  { id: 'ba-ride', who: 'bors', face: 'bors', start: E.BA, en: "Faster, Haldor! Luvale has an army, so all we've got is speed!", zh: '快马加鞭，小白！鲁国有大军，咱们拼的就是快！' },
];
