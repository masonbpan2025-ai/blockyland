import { sequence } from '../../../../cineShots.js';

// Clip 23 (row 19 of PLAN.md, IV.1b: the Hegemon's investiture), builder A, 2026-12-15, at Suncrown Bluff (clip22/sets.js, imported unchanged). The Envoy climbs the altar's two steps with the tray and reads the decree (`ku-meat`, 21.32 s);
// at "and the red bow of command" he lifts the bow off the tray and gives it (ARM G6-G7 pickUp, give, take); Haldor raises it into the sun on a straight arm (BODY S7), `ha-hegemon-rise` (14.35 s), a 9-frame FLASH of Qi's riders
// cresting at Yan under "no neighbor stands alone" (clip 3's, the pocket kit); Bors beats his sword on his board, the six armies answer (CAM S5, BODY S3, episode 2's `sh`).
// PLAN (film seconds): 0 open | 3.4 env (`ku-meat` from 3.4) | 7.4 lords | 10.4 ring | 14.0 envC | 18.0 alt | 21.4 pick | 24.0 give | 27.0 hero (`ha-hegemon-rise` from 27.4) | 32.0 lords2 | 35.0 ringB | 39.2 flashQ | 39.5 heroB | 41.9 bors | 44.4 answer | 47.4 wide | 50.0
export const FPS = 30;
const fr = t => Math.round(t * FPS);
export const parts = [['open', 3.4], ['env', 4.0], ['lords', 3.0], ['ring', 3.6], ['envC', 4.0], ['alt', 3.4], ['pick', 2.6], ['give', 3.0], ['hero', 5.0], ['lords2', 3.0], ['ringB', 4.2], ['flashQ', 9 / FPS], ['heroB', 2.4], ['bors', 2.5], ['answer', 3.0], ['wide', 2.6]];
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: 'suncrown', frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
export const E = {
  CLIMB: 0.2,                   // the Envoy starts up the altar's steps with the tray
  VOICE_E: 3.15,                // (new words and take 2026-12-28, B-42: "red bow" at 19.27, still on PICK; the times that follow are the first take's) ku-meat (21.4 s): "Hear the voice of the Son of Heaven!" 0-3.2; "For calling the lords together and restoring peace under heaven," 3.88-7.74; "Emperor Ilian formally names Haldor of Qi" 8.16-10.54; "the Leader of all Lords!" 10.74-14.96; "Receive the royal sacrificial meat" 15.82-18.54; "and the red bow of command!" 18.92-21.3
  PICK: 22.2,                   // the Envoy's right hand to the bow on the tray ("and the red bow", 22.32)
  GIVE: 23.6,                   // the bow held out to Haldor
  RAISE2: 38.6,                // the second raise, held through `heroB` ("no neighbor stands alone!")
  RAISE: 26.8,                  // Haldor's arm up to the sky with the bow
  VOICE_H: 27.4,                // ha-hegemon-rise (14.35 s): "By the Emperor's decree and the trust of all the realms" 0-3.92; "Qi accepts the charge!" 4.4-6.52; "While this banner flies," 7.2-8.88; "no tyrant goes unchecked" 9.24-11.5; "and no neighbor stands alone!" 11.82-14.12
  BORS: 41.95,                  // Bors beats his sword on his board (CLANG)
  WIDE: 2.6,                    // `wide` is so long: clip 25 goes on from its last frame
  BEAT0: 43.6,                  // the armies answer on this beat, each man at his own offset
  EXIT: 25.2,                   // the Envoy goes down the steps
};
const phr = (at, en, zh) => ({ at, en, zh });
export const LINES = [
  { id: 'ku-meat', who: 'envoy', face: 'envoy', start: E.VOICE_E, en: 'Hear the voice of the Son of Heaven! For calling the lords together and restoring peace under heaven, Emperor Ilian formally names Haldor of Qi the Leader of all Lords! Receive the royal sacrificial meat and the red bow of command!',
    parts: [phr(0, 'Hear the voice of the Son of Heaven!', '奉周天子诏命！'), phr(3.73, 'For calling the lords together and restoring peace under heaven,', '齐侯小白会盟诸侯、一匡天下，'), phr(8.56, 'Emperor Ilian formally names Haldor of Qi', '今册封齐侯为'), phr(11.19, 'the Leader of all Lords!', '诸侯之长！'), phr(16.13, 'Receive the royal sacrificial meat', '赐王室祭肉、'), phr(19.27, 'and the red bow of command!', '彤弓彤矢，代天子号令四方！')],
    zh: '奉周天子诏命！齐侯小白会盟诸侯、一匡天下，今册封齐侯为诸侯之长！赐王室祭肉、彤弓彤矢，代天子号令四方！' },
  { id: 'ha-hegemon-rise', who: 'haldor', face: 'haldor', start: E.VOICE_H, en: 'By the Emperor’s decree and the trust of all the realms—Qi accepts the charge! While this banner flies, no tyrant goes unchecked and no neighbor stands alone!',
    parts: [phr(0, 'By the Emperor’s decree and the trust of all the realms—', '奉天子之命、承天下诸侯之托——'), phr(4.94, 'Qi accepts the charge!', '齐国领受此任！'), phr(7.75, 'While this banner flies,', '齐旗所指，'), phr(9.4, 'no tyrant goes unchecked', '无道必伐，'), phr(11.65, 'and no neighbor stands alone!', '有难必救！')],
    zh: '奉天子之命、承天下诸侯之托——齐国领受此任！齐旗所指，无道必伐，有难必救！' },
];
