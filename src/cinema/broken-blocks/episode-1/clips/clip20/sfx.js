const sfxModel = 'bytedance-seed/seed-audio-1-5';
const take = prompt => ({ model: sfxModel, prompt });
// Clip 20's new takes (VIII.5-VIII.7); one prompt each, sent alone to the sound model (nothing else from the repository).
export const CLIP20_SFX = {
  'sfx-c20-hall': take('Ambience: the quiet inside a small timber hall, a few candles guttering, old oak beams ticking and settling, a faint draught under a door. No voices, no music.'),
  'sfx-c20-hooves': take('Foley: two horses at a standing start then trotting away fast down a dirt road, hooves drumming and fading into the distance, saddle leather creaking. No voices.'),
  'sfx-c20-parchment': take('Close Foley: a rolled parchment scroll with a wax seal handed from one hand to another, soft paper rustle and a cloth sleeve, then quick running footsteps on timber boards. No voices.'),
  'sfx-c20-tongue': take('Foley: a frog\'s sticky tongue flicks out with a quick wet snap, and a single wet gulp, then a short low croak in a misty marsh. No voices.'),
  'sfx-c20-swords': take('Foley: about thirty soldiers draw swords and raise them overhead one after another, raggedly, a rasp of steel on leather scabbards, a few boots shifting on dry earth. No voices, no music.'),
  'sfx-c20-crunch': take('Foley: a big brute bites and loudly crunches a gold seal and chews, a hard metallic crunch, heavy breathing through a nose, a grunt of satisfaction without words.'),
};
