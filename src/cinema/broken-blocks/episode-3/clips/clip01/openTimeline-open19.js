import { sequence } from '../../../../cineShots.js';

// Clip 1, the NEW cold open (B-19, 2026-12-21; STORY P.1-P.2): Suncrown Bluff, 651 BC, in the low gold sun. The ring of the six realms' guards, their bearers holding the banners high; the Envoy's decree
// (`ep3-open-envoy`, 8.171 s, the new take); Haldor raises the red bow on a straight arm into the sun (BODY S7, CAM S4 `hero`), the PING on his gold buckle; the guards beat their swords on their shields, a
// thunder that rolls round the ring, each man on his own beat; the bearers dip the banners toward the altar one after another; the cheer; smash to black; the title card (the old clip 1's own).
// The old clip 1 (the bedchamber and the bricks) is clip01.js's predecessor, kept as clip01-cut.js with its clip01/timeline.js, sets.js and sound.js, which other places import and which are not touched.
// PLAN (film seconds): 0 ring | 2.6 envoy | 5.4 haldorF | 7.9 hero | 10.3 buckle | 11.2 swords | 13.6 ringA | 16.2 banners | 18.7 wide | 22.1 title.
export const FPS = 30;
const fr = t => Math.round(t * FPS);
// the take's length (public/cinema-broken-e3/audio/manifest.json): ep3-open-envoy 8.171 ("By the Emperor's decree" .31-2.72; "Haldor of Qi," 3.34-5.20; "Leader of all Lords!" 5.44-8.04)
export const TAKE = { envoy: 8.171 };
export const parts = [['ring', 2.6], ['envoy', 2.8], ['haldorF', 2.5], ['hero', 2.4], ['buckle', .9], ['swords', 2.4], ['ringA', 2.6], ['banners', 2.5], ['wide', 3.4], ['title', 4.4]];
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: name === 'title' ? 'title' : 'suncrown', frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
export const E = {
  VOICE: 2.7,                          // ep3-open-envoy (8.171 s)
  RAISE: 8.0,                          // Haldor's arm goes up with "Leader of all Lords!" (the word at take 5.44)
  PING: 10.6,                          // the low sun catches the buckle, as the Envoy's last word rings out (take 8.04 = film 10.74)
  BEAT0: 11.2,                         // the first sword on a board; the beat rolls round the ring from here
  ROLL: 2.0,                           // the beat runs round the whole ring in this many seconds
  DIP0: [20.1, 16.5, 17.1, 17.7, 18.9, 19.5],     // each bearer dips his banner toward the altar, one after another round the ring
  TITLE: S.title + .2,                 // the card fades in
};
const phr = (at, en, zh) => ({ at, en, zh });
export const LINES = [
  { id: 'ep3-open-envoy', who: 'envoy', face: 'envoy', start: E.VOICE, en: 'By the Emperor’s decree—Haldor of Qi, Leader of all Lords!', zh: '奉周天子诏命——齐侯小白，诸侯之长！',
    parts: [phr(0, 'By the Emperor’s decree—', '奉周天子诏命——'), phr(3.3, 'Haldor of Qi,', '齐侯小白，'), phr(5.4, 'Leader of all Lords!', '诸侯之长！')] },
];
