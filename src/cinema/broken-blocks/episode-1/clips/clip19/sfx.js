// Clip 19's story sounds (VIII.1-VIII.4, 2026-12-08: all new ids), recorded once each by sfxTakes.mjs through OpenRouter (ByteDance Seed Audio 1.5, as
// CLIP18_SFX): only these prompts are sent. Clips 15-18's takes are used again where the sound is the same (the embers, the kneel, the blink).
const sfxModel = 'bytedance-seed/seed-audio-1-5';
const take = prompt => ({ model: sfxModel, prompt });
export const CLIP19_SFX = {
  'sfx-c19-wind': take('Ambience: cold grey dawn wind moving through a burnt ruined marble city, fine ash stirring and settling, a distant creak of charred timber, one last small crackle of a dying fire. No voices, no music.'),
  'sfx-c19-laurel': take('Close Foley: a thin metal laurel wreath is set gently on a kneeling young man\'s head: a soft metal clink and a rustle of cloth, then a hush, a boot crunching dry ash.'),
  'sfx-c19-cheer': take('Crowd: a thin ragged cheer from only a handful of exhausted survivors, five or six hoarse voices shouting unevenly and not together, trailing off into silence and wind.'),
  'sfx-c19-road': take('Foley: a short column of riders and people on foot moving slowly along a dirt road in the morning: horse hooves at a walk, leather harness creak, many shuffling footsteps, a horse snorting. No voices.'),
};
