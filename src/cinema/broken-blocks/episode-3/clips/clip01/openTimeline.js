import { EDIT1, FPS as RATE, layout } from '../clip00/trailer.js';

// Clip 1, the second half of the trailer (NOTES B-21, 2026-12-21): the stop (the Envoy's decree over the gold hour at Suncrown Bluff and what the peace cost), the climax (the red bow into the sun, the swords on the shields),
// the burst, black, the title card. The cuts are in clip00/trailer.js with clip 0's; this file puts them on the clock with the events of the live picture. The cold open of B-19 is kept as openTimeline-open19.js.
export const FPS = RATE;
export const SHOTS = layout(EDIT1).map(s => ({ ...s, scene: s.kind === 'live' ? 'suncrown' : s.kind }));
export const FRAMES = SHOTS.at(-1).to, END = FRAMES / FPS;
export const S = Object.fromEntries(SHOTS.map(s => [s.name, s.at]));
// the take's length (public/cinema-broken-e3/audio/manifest.json): ep3-open-envoy 8.171 ("By the Emperor's decree" .31-2.72; "Haldor of Qi," 3.34-5.20; "Leader of all Lords!" 5.44-8.04)
export const TAKE = { envoy: 8.171 };
const VOICE = .7;
export const E = {
  VOICE,                               // .7 s of wind first: the blow that ends clip 0 is let die
  RAISE: VOICE + 5.3,                  // Haldor's arm begins to rise as "Leader" begins (take 5.44)
  PING: S.ping + .1,                   // the low sun catches the buckle
  BEAT0: S.swords + .1,                // the first sword on a board, .1 s into its shot; the beat rolls round the ring from here
  ROLL: 1.0,                           // the beat runs round the whole ring in this many seconds
  TITLE: S.title,                      // the card
};
const phr = (at, en, zh) => ({ at, en, zh });
export const LINES = [
  { id: 'ep3-open-envoy', who: 'envoy', face: 'envoy', start: E.VOICE, en: 'By the Emperor’s decree—Haldor of Qi, Leader of all Lords!', zh: '奉周天子诏命——齐侯小白，诸侯之长！',
    parts: [phr(0, 'By the Emperor’s decree—', '奉周天子诏命——'), phr(3.3, 'Haldor of Qi,', '齐侯小白，'), phr(5.4, 'Leader of all Lords!', '诸侯之长！')] },
];
