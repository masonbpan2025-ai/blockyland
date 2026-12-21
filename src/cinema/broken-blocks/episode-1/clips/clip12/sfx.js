// Clip 12's story sounds that the library did not have (V.15 and V.21), recorded once each by sfxTakes.mjs through
// OpenRouter (ByteDance Seed Audio 1.5, as clip 7's CLIP07_SFX): only these prompts are sent.
const sfxModel = 'bytedance-seed/seed-audio-1-5';
export const CLIP12_SFX = {
  'sfx-c12-wolves': { model: sfxModel, prompt: 'Two big wolves chasing prey across an open grassy field, barking, snarling and snapping their jaws as they run, close by, about two seconds.' },
  'sfx-c12-squeal': { model: sfxModel, prompt: 'Three panicked pigs running for their lives across a field, squealing loudly and frantically, high shrill squeals and grunts, about two seconds.' },
  'sfx-c12-snarl': { model: sfxModel, prompt: 'One big angry wolf growling low and snarling right in front of the listener, a deep rumbling growl, then a sharp snapping bark.' },
  'sfx-c12-ravager': { model: sfxModel, prompt: 'A huge horned beast like a rhinoceros startled and backing away: one alarmed deep snort and a low grunting bellow.' },
  'sfx-c12-squash': { model: sfxModel, prompt: 'Close Foley: a huge heavy animal sits down hard on something soft and wet, one deep heavy thud with a loud wet squish, like a giant rubber toy flattened.' },
  'sfx-c12-croak': { model: sfxModel, prompt: 'One single slow, wobbly, dazed croak of a big bullfrog, close by, then silence.' },
  'sfx-c12-armies': { model: sfxModel, prompt: 'Hundreds of soldiers on an open field at dawn shouting in confusion, men yelling and calling out, armour clanking, animals barking among them, chaotic, no music.' },
  // (sfx-c12-armies came out a crowd of children screaming on a ride, the listener 2 of 10: again, deep men's voices)
  'sfx-c12-armies-2': { model: sfxModel, prompt: 'A great army of grown men in armour on a field at dawn, deep male voices shouting and calling out in confusion over each other, a horse whinnying, armour and shields clanking. No music, no children, no cheering.' },
  'sfx-c12-slosh': { model: sfxModel, prompt: 'Close Foley of a man in soaked clothes hauling himself out of a pond onto a grassy bank: a big slosh of water, water pouring off him and dripping.' },
  'sfx-c12-pant': { model: sfxModel, prompt: 'A very large dog panting heavily after a long run, fast rhythmic breaths, close by.' },
};
