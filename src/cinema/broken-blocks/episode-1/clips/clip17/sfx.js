// Clip 17's story sounds (VII.16-VII.22, round 01, 2026-12-08: all new ids, never an earlier take), recorded once each
// by sfxTakes.mjs through OpenRouter (ByteDance Seed Audio 1.5, as CLIP16_SFX) and scored by its listening model: only
// these prompts are sent. Clip 15's and 16's takes are used again where the sound is the same (the siege, the feet,
// the steel, a blade on a board, the thrown men, the groans).
const sfxModel = 'bytedance-seed/seed-audio-1-5';
const take = prompt => ({ model: sfxModel, prompt });
export const CLIP17_SFX = {
  'sfx-c17-roar': take('A line of thirty soldiers in a stone gateway roar together as one, a short fierce defiant battle shout of men, no words, then it breaks off.'),
  'sfx-c17-bash': take('Close Foley: a heavy wooden shield is slammed hard into an armoured body, a deep thud of wood on leather and metal, a grunt of breath knocked out, boots skidding back on stone.'),
  'sfx-c17-hit': take('Close Foley: a sword blade cuts hard across a body in armour, a heavy chop through leather and mail with a scrape of steel, and a short choked gasp.'),
  'sfx-c17-chest': take('Close Foley: a heavy wooden chest bound with iron falls onto marble steps and bursts open, wood cracking and splintering, iron bands clanking.'),
  'sfx-c17-gems': take('Close Foley: a handful of hard glassy gemstones spill and bounce down white marble steps, a bright clattering rain of little gems that skitter and settle.'),
  'sfx-c17-stride': take('Close Foley: a giant in heavy armour walks slowly on stone flagstones, four or five slow heavy footsteps with a creak and clink of plate armour.'),
  'sfx-c17-sweep': take('Close Foley: a huge heavy blade swung with great force crashes into a wooden shield, a splitting crack of wood and a long scrape of steel.'),
  'sfx-c17-clatter': take('Close Foley: an armoured soldier is hurled backwards and crashes onto stone flagstones, his armour and shield clattering and scraping across the stones as he slides.'),
  'sfx-c17-pauldron': take('Close Foley: a sword blade strikes and scrapes across a steel shoulder plate, a sharp ringing clang and a hiss of sparks.'),
  'sfx-c17-shatter': take('Close Foley: a wooden shield shatters under a crushing overhead blow, a loud splitting crack of wood breaking apart, its iron rim ringing as the pieces fall on stone.'),
  'sfx-c17-fall': take('Close Foley: a man in armour sinks to his knees on stone and then falls forward onto the flagstones, the dull heavy clatter of armour on stone, then silence.'),
};
