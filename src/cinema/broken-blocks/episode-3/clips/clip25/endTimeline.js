import { sequence } from '../../../../cineShots.js';

// Clip 25, the NEW ending (B-19, 2026-12-21; STORY IV.2): Suncrown Bluff in the last gold light, on from clip 23's last frame (B-46, 2026-12-28: clip 24 is out of the film: the same crane, people, light and beat of the swords), the cheer rolling out and the evening wind coming in. One slow high wide turning round the bluff; then Haldor on the altar with the red bow, crown and face whole, the sun going down;
// fade to black; the cards (episode 4's clip 36 style): "651 BC · Suncrown Bluff", END OF EPISODE 3, "Next time: Episode 4 · The Exiled Hegemon". The old clip 25 (the feast) is clip25-cut.js.
// (B-44, 2026-12-28, the user: "Haldor should hold up the red bow of command over his head proundly and there should be good camera shot on him making him look like a real hero": `close`, where he only stood with it, gives way to three shots.)
// PLAN (film seconds): 0 wide (clip 23's crane goes on, turning) | 3.2 lift (the bow goes up, the lens with it) | 5.8 army (before him: the bow over his head, all the hosts at his back) | 8.6 sky (from his feet, a slow arc round him and in) | 13.6 fade | 14.6 c1 | 17.2 c2 the lesson | 22.7 c3 next time | 25.7 end.
export const FPS = 30;
const fr = t => Math.round(t * FPS);
export const parts = [['wide', 3.2], ['lift', 2.6], ['army', 2.8], ['sky', 5.0], ['fade', 1.0], ['c1', 2.6], ['c2', 5.5], ['c3', 3.0]];
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: /^c\d/.test(name) ? 'cards' : 'suncrown', frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
export const E = {
  RAISE: S.lift + .3,                  // the bow leaves his side; it is over his head 14 frames later and stays there to the end of the fade
  FADE: S.fade,                        // the picture goes to black over the fade shot (1.0 s)
};
export const LINES = [];
// The lesson learned on the second card (B-33, 2026-12-21, the user: "it should be the lesson learned, just like in the end of episode 1 and 2"): episode 2's clip26 form, the card 0.25 s into its part and 5.0 s long, the
// English wrapped over the Chinese on black. The wording is in this one place: the user may still change it.
export const LESSON = { en: 'Strength wins respect. Kindness wins friends.\nA noble cause turns them both into your shield.', zh: '实力赢得敬畏，仁厚赢得挚友，大义则将二者化作你最坚固的盾。' };
export const CARD_LESSON = { at: S.c2 + .25, len: 5.0 };
