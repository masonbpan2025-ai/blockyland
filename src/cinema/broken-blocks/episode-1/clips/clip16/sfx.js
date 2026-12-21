// Clip 16's story sounds (VII.12-VII.15, round 01, 2026-12-08: all new ids, never an earlier take), recorded once each
// by sfxTakes.mjs through OpenRouter (ByteDance Seed Audio 1.5, as CLIP15_SFX) and scored by its listening model: only
// these prompts are sent.
const sfxModel = 'bytedance-seed/seed-audio-1-5';
const take = prompt => ({ model: sfxModel, prompt });
export const CLIP16_SFX = {
  // VII.12 the five realms at night
  'sfx-c16-qin': take('Night on a high black stone fortress wall over a desert of red rock: a dry wind gusting, and far below, thick lava bubbling and popping slowly.'),
  'sfx-c16-boots': take('Close Foley: a heavy armoured man turns on his heel on a stone wall-walk and strides away, four or five slow heavy boot steps on stone, a little metal clink.'),
  'sfx-c16-snore': take('Close Foley: a fat man asleep in a big soft bed gives one deep rumbling snore that breaks off with a snort as he half wakes; a quiet room at night.'),
  'sfx-c16-quilt': take('Close Foley: a man in bed claps both hands over his head, a soft slap of palms, and the linen sheets and a feather pillow rustle.'),
  'sfx-c16-snow': take('A gust of cold wind across an icy castle rampart at night in falling snow, a soft hiss of snowflakes, then the wind dropping.'),
  'sfx-c16-brazier': take('Two iron braziers burning in a stone castle yard at night: steady crackling wood fire, a few pops and snaps, a soft breeze.'),
  'sfx-c16-swamp': take('A mangrove swamp at night: frogs croaking slowly, water lapping gently against wooden stilts, crickets far off.'),
  'sfx-c16-cup': take('Close Foley: a small clay tea cup lifted off a wooden table with a soft knock of clay on wood, a gentle slosh of tea inside.'),
  'sfx-c16-sip': take('Close Foley: a woman takes one slow quiet sip of hot tea from a cup, a small satisfied breath out after it.'),
  // VII.13 the siege goes on
  'sfx-c16-siege': take('A castle under siege at night from a distance: a great mass of creatures roaring and rasping at the walls, steel clashing faintly, fires crackling, shouts.'),
  'sfx-c16-board': take('Close Foley: a long sword blade chops hard into a wooden shield, one heavy crack of wood and a grunt.'),
  'sfx-c16-steel': take('Close Foley: a sword swung level whooshes through empty air as a man leans back out of its way, then boots scuff on stone.'),
  // VII.14-15 the ram and the gate
  'sfx-c16-wheels': take('A heavy wooden battering ram on four big wooden wheels rolling slowly over a wooden bridge: deep creaking of the axles, the wheels rumbling over planks, men straining.'),
  'sfx-c16-grunt': take('Four men straining together to haul a heavy wooden battering ram backwards on its wheels: rough rasping grunts of effort in rhythm, feet scraping on stone.'),
  'sfx-c16-blow': take('A huge oak battering ram slams into a thick barred oak gate: one heavy deep wooden crack of impact, the wood shuddering, an iron bar rattling in its brackets. Short, no echo boom.'),
  'sfx-c16-bar': take('Close Foley: a heavy iron-bound wooden bar jumps and rattles in its iron brackets on a gate after a blow, a hard metallic clank and wooden knock.'),
  'sfx-c16-boards': take('Close Foley: five soldiers slam their wooden shields against a big wooden gate, a ragged series of hard wooden thumps and the rattle of mail.'),
  'sfx-c16-crack': take('A battering ram strikes a great oak gate and the planks crack and splinter: a sharp loud splitting of wood, fibres tearing, iron bands creaking.'),
  'sfx-c16-split': take('A thick oak beam barring a gate splits in two under a blow: a bright loud snapping crack of wood breaking, then splinters falling.'),
  'sfx-c16-burst': take('A great barred oak gate bursts open under a battering ram: the oak bar snapping with a bright crack, planks splitting and splintering, iron bands ringing as they tear, the heavy gate leaves slamming back against stone walls, chips of stone pattering down.'),
  'sfx-c16-thrown': take('Several armoured soldiers are thrown backwards off their feet and crash onto a stone floor: short cries knocked out of them, armour and shields clattering and scraping on stone.'),
  'sfx-c16-groan': take('Close: soldiers lying stunned on a stone floor after being thrown down, groaning and coughing, armour shifting, small bits of wood and stone settling.'),
  // (the listener scored blow 1, cup 4 and grunt 4: asked again, new ids)
  'sfx-c16-blow2': take('Close and loud: a massive tree-trunk battering ram smashes into a huge barred oak castle gate: one enormous splintering wooden thud, the thick gate boards shuddering and creaking, an iron bar clanging in its brackets. Loud and short.'),
  'sfx-c16-cup2': take('Close Foley in a quiet room: a small clay cup is picked up from a wooden table, one soft knock of clay on wood and a little slosh of tea inside. No footsteps.'),
  'sfx-c16-grunt2': take('Four hoarse masked men heave a heavy battering ram forward together: one short harsh rasping group grunt of effort, several voices at once, and heavy wooden wheels starting to roll.'),
};
