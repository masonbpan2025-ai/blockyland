const sfxModel = 'bytedance-seed/seed-audio-1-5';
const take = prompt => ({ model: sfxModel, prompt });
// Clip 21's new takes (VIII.8-VIII.10); one prompt each, sent alone to the sound model (nothing else from the repository).
export const CLIP21_SFX = {
  'sfx-c21-lava': take('Ambience: a channel of molten lava inside a stone fortress, slow thick bubbling, deep glugs and a low crackle, dry heat, a faint rumble. No voices, no music.'),
  'sfx-c21-flare': take('Foley: a sheet of paper falls into molten lava and catches with a sharp hiss then a sudden whoosh flare, crackling as it burns away, a low roar fading to bubbling. No voices.'),
  'sfx-c21-road': take('Ambience: a cold wind over a long empty road at night, hollow and distant, faint rattle of dust and a far howl. No voices, no music.'),
};
