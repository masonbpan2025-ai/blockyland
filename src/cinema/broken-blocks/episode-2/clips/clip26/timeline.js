import { sequence } from '../../../../cineShots.js';
import * as DR from '../../../../cineDrum.js';

// Clip 26 (V.3, the host musters, and the end of episode 2), the speed process, 2026-12-12 (clips/INVENTIONS.md I26-1..). The real takes set the length: ha-march 11.85 s, the roar's four takes 4.8-5.8 s.
// PLAN (film seconds).
//   0-1.6 gr   clip 25's last frame on: Haldor's face, the slow fierce grin spreading        1.6-6.4 hm   he steps round Galen to the table's west end, takes the golden helmet and puts it on (B-39)
//   6.4-9.5 pw  cut to the parade square: the host drawn up, the crimson standard beside Qi's anchor banner; Haldor strides out before it, Galen at his shoulder
//   9.7 ha-march starts ("Prime Minister Galen is right--")  9.5-11.9 dr  he draws his sword from the hip (the sword-fight kit's draw)   11.9-13.8 hh  his face, the sword stood up before him
//   13.8-17.5 lh  lowHero: the sword goes up on "and Qi answers the call!" and stays; "Sound the war drums!" -> the first drum at 17.6   17.5-19.6 dm  a drummer on a stroke
//   19.6-21.5 sh  the swordsmen beat their swords on their shields, on the drums' beat (each at his own offset)   21.9 the roar (four takes layered, the library's crowd under)   21.5-25.9 rw  the host roars, banners snapping
//   25.9-29.0 cd  the picture goes to black and the card (episode 1's form): 663 BC · Goldport; the drums carry on into the end titles
//   29.0-38.0 card1, card2 (B-45: card1 5.5 s for the user's longer lesson line)  (B-43, 2026-12-16, the user: "end the episode 2 the same way as episode 1, show a line of the lesson learned, and show the name of the next episode"): episode 1's
//   form (its clip21/timeline.js: card1 4.0 s, card2 3.5 s, each card 0.25 s into its part, 3.5 and 3.0 s long): the lesson, then "Next time: The First Hegemon"; the main theme, full, under them
export const FPS = 30;
const fr = t => Math.round(t * FPS);
// (B-21 skills round, 2026-12-14: pw is CROWD S1's passAndRise (2.3 s) and a hard cut to Haldor striding (ps, CROWD S2); sh is CROWD S3, three of the front rank beating their boards, and runs on into the roar;
//  rw is the roar's wide, passAndRise again, 2.7 s, into the card. The seams with clip 25 and the card's time (25.9) are kept; the sound's cues at S.pw, S.dm and S.sh are where they were)
export const parts = [['gr', 1.6, 'war'], ['hm', 4.8, 'war'],   // (B-39: gr 2.8 -> 1.6, hm 3.6 -> 4.8: the cut on his first step)
   ['pw', 2.3], ['ps', .8], ['dr', 2.4], ['hh', 1.9], ['lh', 3.8], ['dm', 1.1], ['d2', .9], ['sh', 3.6], ['rw', 1.4], ['cd', 4.4],
   ['card1', 5.5], ['card2', 3.5]];   // (B-45: card1 4.0 -> 5.5, the user's longer lesson line held 5.0 s to be read)
  //   // (B-43: cd 5.4 -> 4.4, so the lesson follows the Goldport card as "END OF EPISODE 2" did; the cards over the black, as episode 1 ends)
// (B-28 round, 2026-12-14: lh runs to the first doubled stroke (17.6, E.DRUM0), and the old dm's 2.0 s are DRUMMING S7 (dm: the row raked from its north end) and S8 (d2: two skins from the front); rw gives its last 1.3 s
//  to cd, now DRUMMING S16, the lens rising back over the drums to the host as its swords go up, into the fade at the card's own time, kept at 25.9)
export const SHOTS = sequence(0, parts.map(([name, len, scene]) => ({ name, scene: scene ?? 'parade', frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
export const TAKE = { ha: 11.85, roar: [5.47, 5.75, 5.14, 4.81] };     // the real takes (OpenRouter, 2026-12-12)
const GA = 9.7, ROAR = GA + 12.2;
export const E = {
  GA,
  WALK: 1.4,              // Haldor steps round Galen to the helmet (B-39, 2026-12-16: was 2.9; his way to the table's west end, where the moved helmet is in his reach, is 5.6 m)
  GRAB: 4.95,             // his hands close on the helmet, one each side (rule 0b, 2026-12-15: clip 10's two-hand take; was 4.7, one fist)
  CROWN: 5.683,           // and the crowning move sets it on his head (clip 10's: 22 frames after the grab)
  DRAW: GA + .3,          // the hand to the hilt, the blade out
  RAISE: GA + 4.3,        // the sword goes up ("and Qi answers the call!")
  DRUM0: GA + 7.9,        // the first war drum, on the order's last word
  SHIELD0: GA + 8.45,     // the swords begin to beat on the shields
  ROAR,                   // the host's roar
  CARD: 25.9,             // (B-28: the card's time kept; cd starts at 24.6 now, its rise seen before the fade)
  CARD1: S.card1 + .25, CARD1_LEN: 5.0,   // (B-45: 3.5 -> 5.0, the longer line)
      // (B-43: the lesson; episode 1's clip21/timeline.js E.CARD1)
  CARD2: S.card2 + .25, CARD2_LEN: 3.0,   // (B-43: "Next time"; its E.CARD2)
};
export const PERIOD = .75;                                                              // the drums' beat: 80 a minute
export const BEATS = Array.from({ length: 40 }, (_, k) => +(E.DRUM0 + k * PERIOD).toFixed(3)).filter(t => t < END);   // the nominal beat: each drummer's own list is humanized from it
// (B-28, DRUMMING S5-S7, drummingStory.js:40-41: a march as the host stands, from the cut to the square, then doubled on the order: the first doubled stroke on dm's cut, lower strokes, the same whip)
export const corpsBeat = i => DR.humanize(DR.drumBeats([{ from: S.pw + .4, to: E.DRUM0 - .01, bpm: 60 / PERIOD, hands: 'R', power: .6 }, { from: E.DRUM0, to: END, bpm: 120 / PERIOD, hands: 'R', power: 1.1 }]), { seed: 60 + i });
export const LINES = [
  { id: 'ha-march', who: 'haldor', face: 'haldor', start: GA, en: 'Prime Minister Galen is right—Qi keeps its word, and Qi answers the call! Sound the war drums! Every banner north—we march to save Yan!',
    zh: '国相所言极是——齐国一言九鼎，天下有难，齐必赴之！擂响战鼓！全军北上——驰援燕国！',
    parts: [{ at: 0, en: 'Prime Minister Galen is right—', zh: '国相所言极是——' }, { at: 2.55, en: 'Qi keeps its word,', zh: '齐国一言九鼎，' }, { at: 4.1, en: 'and Qi answers the call!', zh: '天下有难，齐必赴之！' },
      { at: 6.5, en: 'Sound the war drums!', zh: '擂响战鼓！' }, { at: 8.4, en: 'Every banner north—', zh: '全军北上——' }, { at: 9.95, en: 'we march to save Yan!', zh: '驰援燕国！' }] },
  { id: 'cr-roar1', who: 'host1', face: 'host', start: ROAR, en: 'HONOR THE EMPEROR! REPEL THE RAIDERS! MARCH!', zh: '尊王攘夷！出征！',
    parts: [{ at: 0, en: 'HONOR THE EMPEROR!', zh: '尊王！' }, { at: 2.1, en: 'REPEL THE RAIDERS!', zh: '攘夷！' }, { at: 4.25, en: 'MARCH!', zh: '出征！' }] },
];
