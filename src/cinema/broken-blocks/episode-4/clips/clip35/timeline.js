import { sequence } from '../../../../cineShots.js';

// Clip 35 (V.2a, Earthmound's balcony at dusk, 632 BC: the dirt block set on the rail, "the two who went before"), the speed process, 2026-12-20: the shots, the times of what happens, the lines.
// Voices (public/cinema-broken-e4/audio, their own envelopes): ep4-end-ge 8.37 s (George, Schedar): "You're the most powerful man under heaven, my lord..." 0-4.0; "and you still carry a lump of Westmarch mud?" 4.7-8.3 ("Westmarch mud" about 7.2-8.2);
// ep4-lesson 20.91 s (Caspian, Alnilam): "Look at the two who went before us, George." 0-2.9; "Duke Haldor rose to the top" 3.8-6.1 ("Duke Haldor" 3.8-4.9); "then drowned in soft cushions ... who he was." 7.0-12.7; "Duke Sorin clung" 13.9- ("Duke Sorin" 13.95-15.0); to "really is." 20.9
export const FPS = 30;
const fr = t => Math.round(t * FPS);
export const TAKE = { ge: 8.37, lesson: 20.91 };
const parts = [
  ['dusk', 5.0],      // CAM: from the plains the balcony at dusk: the three walk to the stone rail, lanterns lit along the terrace, the hall's warm door behind
  ['set', 4.4],       // ARM G7: Caspian's hand into his cloak, out, and the weathered dirt block set down on the stone rail (sharp, lit by the lanterns)
  ['ge1', 4.9],       // FACE S9: George, old regent beside a lord, eyeing the block, half-smiling: "You're the most powerful man under heaven, my lord..."
  ['blk', 2.9],       // the block on the rail, George's eyes on it: "... and you still carry a lump of Westmarch mud?"
  ['fl1', 9 / FPS],   // FLASH (CAM S12, 9 frames): clip 1's drop, the farmer's block into Caspian's bowl, under "Westmarch mud"
  ['cas', 1.5],       // Caspian: a quiet smile, the hand to the block
  ['l1', 3.8],        // "Look at the two who went before us, George."
  ['fl2', 9 / FPS],   // FLASH: Haldor among the red cushions (episode 3's clip 30), under "Duke Haldor"
  ['l2', 4.4],        // "... rose to the top, then drowned in soft cushions and flatterers"
  ['l3', 3.5],        // George listening
  ['l4', 1.97],       // "... until he forgot who he was."
  ['fl3', 9 / FPS],   // FLASH: Sorin with his book at the Redwater (clip 3), under "Duke Sorin"
  ['l5', 3.75],       // "... clung to his book of rules and was beaten"
  ['l6', 2.9],        // "... because he wouldn't see the world as it really is."
  ['end', 3.1],       // the dusk over the plains; his hand rests on the block
];
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: 'em', frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
export const E = {
  ARRIVE: 4.0,                       // the three at the rail
  REACH: S.set + .35, OUT: S.set + .35 + 24 / FPS, DOWN: S.set + .35 + 46 / FPS,    // the hand into the cloak, out with the block (frame 24 of the gesture), the block set down (frame 46)
  GE: 10.0, LESSON: 19.0,            // the voices
  FLASH1: S.fl1, FLASH2: S.fl2, FLASH3: S.fl3,
  REST: S.cas + .5,                  // the hand comes to rest on the block
};
export const LINES = [
  { id: 'ep4-end-ge', who: 'george', start: E.GE, en: 'You\u2019re the most powerful man under heaven, my lord\u2026 and you still carry a lump of Westmarch mud?', zh: '您如今已是诸侯之长了，君上……居然还留着当年五鹿那块泥巴？',
    parts: [{ at: 0, en: 'You\u2019re the most powerful man under heaven, my lord\u2026', zh: '您如今已是诸侯之长了，君上……' }, { at: 4.7, en: 'and you still carry a lump of Westmarch mud?', zh: '居然还留着当年五鹿那块泥巴？' }] },
  { id: 'ep4-lesson', who: 'caspian', start: E.LESSON, en: 'Look at the two who went before us, George. Duke Haldor rose to the top\u2014then drowned in soft cushions and flatterers until he forgot who he was. Duke Sorin clung to his book of rules and was beaten because he wouldn\u2019t see the world as it really is.',
    zh: '看看咱们前面的两位吧，乔治。齐桓公登上了诸侯之长的位子——却沉溺于锦衣玉食和阿谀奉承，忘了来时的路。宋襄公死守僵化的旧礼法，不看现实，结果一败涂地。',
    parts: [{ at: 0, en: 'Look at the two who went before us, George.', zh: '看看咱们前面的两位吧，乔治。' },
      { at: 3.8, en: 'Duke Haldor rose to the top\u2014then drowned in soft cushions and flatterers until he forgot who he was.', zh: '齐桓公登上了诸侯之长的位子——却沉溺于锦衣玉食和阿谀奉承，忘了来时的路。' },
      { at: 13.9, en: 'Duke Sorin clung to his book of rules and was beaten because he wouldn\u2019t see the world as it really is.', zh: '宋襄公死守僵化的旧礼法，不看现实，结果一败涂地。' }] },
];
