// Clip 18's story sounds (VII.23-VII.29, 2026-12-08: all new ids, never an earlier take), recorded once each by sfxTakes.mjs through
// OpenRouter (ByteDance Seed Audio 1.5, as CLIP17_SFX) and scored by its listening model: only these prompts are sent. Clips 15 and 17's takes
// are used again where the sound is the same (the blink, the beacon, the giant's stride, the wind, the funeral bell, the embers).
const sfxModel = 'bytedance-seed/seed-audio-1-5';
const take = prompt => ({ model: sfxModel, prompt });
export const CLIP18_SFX = {
  'sfx-c18-climb': take('Close Foley: three people hurrying up a steep gravelly mountain path at night, loose gravel and stones sliding under their boots, ragged panting breaths, cloth and a long dress rustling, a stumble and a scramble.'),
  'sfx-c18-crown': take('Close Foley: a thin metal crown falls onto a stone floor from a man\'s height: one bright light metal ring, a smaller second ring, then it stops dead and lies still in soft ash, silence after.'),
  'sfx-c18-raise': take('Close Foley: a long heavy sword slowly drawn back and raised overhead by a giant: a creak of leather grip, a long soft whisper of steel through air, then sudden total silence.'),
  'sfx-c18-down': take('Close Foley: slow measured footsteps of several people going down a dark gravelly mountain path, boots on loose stones, a long dress brushing the ground, fading into the distance.'),
};
