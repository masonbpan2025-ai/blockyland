// Clip 15's story sounds (VII.6-VII.11, round 04, 2026-12-08: all new, B-43; never the c15-* or c15r3-* takes),
// recorded once each by sfxTakes.mjs through OpenRouter (ByteDance Seed Audio 1.5, as clip 12's CLIP12_SFX) and
// scored by its listening model: only these prompts are sent.
const sfxModel = 'bytedance-seed/seed-audio-1-5';
const take = prompt => ({ model: sfxModel, prompt });
export const CLIP15_SFX = {
  // VII.6 the alarm and the rush
  // round 10 (2026-12-09): replace synthesized epicSound armyRush (heard as strange game/electronic buzzing 0:00-0:10)
  // with grounded, historical medieval battle and army marching recordings in the style of The Lord of the Rings
  'sfx-c15r10-march1': take('Epic historical film sound: a vast medieval army of thousands of armoured foot soldiers marching rapidly in heavy cadence across earth and grass toward a stone fortress, thunderous rhythmic pounding of hundreds of heavy boots on dirt, iron chainmail, armour plates and wooden shields clanking and rattling together, deep ground-shaking rumble of an approaching host.'),
  'sfx-c15r10-march2': take('Close low-angle outdoor field recording of a medieval infantry army in heavy iron armour running and charging past over a grassy dirt plain: fast heavy thudding of dozens of iron-shod boots trampling earth and turf, metallic clatter of chainmail, swords, spears and wooden shields rushing past.'),
  'sfx-c15r10-wardrums': take('Historical medieval battlefield war drums: massive deep hide battle drums and heavy wooden war drums beating a relentless, slow, ominous military march rhythm outdoors, echoing across an open plain at night, like an approaching ancient siege army.'),
  'sfx-c15r10-warhorn': take('Historical medieval battlefield at night: one deep, low, resonant bronze and animal war horn blowing a long grim battle call from a distant advancing army across an open plain, echoing over stone walls in the cold night air.'),
  'sfx-c15r10-battle1': take('Epic historical medieval siege battle sound outdoors at night: a vast army of thousands of ancient warriors marching and charging toward a castle, heavy rhythmic footsteps pounding earth, spears and swords banging rhythmically against wooden shields, deep war drums and grim distant male battle shouts across a dark plain.'),
  'sfx-c15r10-battle2': take('Distant historical medieval siege ambience across an open plain at night: the steady low thunder of a huge ancient army advancing toward castle walls, muffled heavy marching boots on earth, clattering iron armour and weapons, and distant rough male battle cries.'),
  'sfx-c15r10-ram': take('Close outdoor foley: a massive heavy wooden medieval battering ram on thick iron-rimmed wooden wheels being pushed slowly across dirt and grass by soldiers, heavy timber creaking and groaning, thick wheels crunching and grinding over earth and gravel, armoured boots tramping alongside.'),
  // round 09b (B-56, note 1: "replace the strange mysterious sound at the beginning [with] just normal army rushing sound"; epicSound's steps alone
  // were heard as machine-gun fire): an ordinary army's charge, plainly asked for
  'sfx-c15r9-army1': take('A large army of soldiers charging on foot across an open grassy field toward a castle: hundreds of heavy running footsteps on grass and earth, armour and weapons rattling, a rising battle cry of many men’s voices. No music, no gunfire, no creatures, no electronic sounds.'),
  'sfx-c15r9-army2': take('Field recording of a medieval infantry charge: a great mass of men running hard over grass and earth toward a castle, hundreds of heavy boots thudding, chain mail and shields rattling, a long rising war cry from many men’s throats. No music, no gunfire, no creatures, no electronic sounds.'),
  // (the listener, unprompted, heard army1-3 as a laser blast, a vehicle flyby, a stadium crowd: plain field recordings asked for instead)
  'sfx-c15r9-army4': take('Realistic outdoor field recording, recorded from the side of a grass field: about two hundred men running past together, their feet thudding and swishing on the grass, leather and metal gear jingling, men shouting wordless cries as they run. No music, no whooshes, no explosions, no engines, no gunfire, no sound design.'),
  'sfx-c15r9-army5': take('Historical battle reenactment recorded on a meadow: hundreds of reenactors in armour running forward together, the rumble of many feet on soft ground, chain mail and wooden shields clinking and knocking, a long wordless battle cry from many men. Natural recording, no music, no whooshes, no impacts, no engines.'),
  'sfx-c15r9-army6': take('Plain documentary sound of a large crowd of men running across a field: the drumming of hundreds of footsteps on earth, heavy breathing, clinking metal and creaking leather, and many men yelling together as they run. No music, no cinematic effects, no vehicles, no explosions.'),
  // (army4-6: heard as punches, a car crash: asked for now as the wall-walk's feet were, which the listener names as running soldiers)
  'sfx-c15r9-army7': take('Foley: a big company of soldiers in armour running across a grass field, many boots thudding on the turf at once, mail and plates rattling, men breathing hard and shouting as they run. No music.'),
  'sfx-c15r9-army8': take('A great crowd of soldiers running toward a castle over open ground: a deep rumble of hundreds of boots on earth, armour and spears rattling, and a loud roar of many men shouting a battle cry. Like a field recording of a real battle charge. No music.'),
  'sfx-c15r9-army9': take('Foley, wide: an army on foot charging over a grassy plain, hundreds of running boots drumming on the ground, shields and armour clattering, the whole army yelling. No music, no whooshes.'),
  // (army7-9: heard as an arena crowd with whooshes and impacts. The rush made of two plain parts the listener can name: the feet, asked for as
  // the wall-walk's feet were, and the men's cry)
  'sfx-c15r9-feet40': take('Close Foley: forty soldiers in armour running over grass and earth, boots thudding, mail and plates rattling, men panting, the group passing close by.'),
  'sfx-c15r9-cry': take('Many men shouting a long battle cry together as they run, a rough deep wordless roar from a large group of soldiers outdoors, heard from a little way off. No music.'),
  // (round 09c: the older model, with army1's prompt, in case it makes a plainer charge)
  'sfx-c15r9-army1s10': { model: 'bytedance-seed/seed-audio-1-0', prompt: 'A large army of soldiers charging on foot across an open grassy field toward a castle: hundreds of heavy running footsteps on grass and earth, armour and weapons rattling, a rising battle cry of many men’s voices. No music, no gunfire, no creatures, no electronic sounds.' },
  'sfx-c15r9-army3': take('Hundreds of foot soldiers rushing to attack a fortress: the rumble of many running feet on soft ground, swords, spears and armour clattering, men shouting and roaring together as they charge. No music, no gunfire, no creatures, no electronic sounds.'),
  'sfx-c15r4-bells': take('Big bronze alarm bells ringing fast and hard from the towers of a stone city at dusk, several bells clanging out of step, urgent, echoing over the walls.'),
  'sfx-c15r4-horde': take('A huge horde of tall dark creatures charging across a grassy plain toward a castle: hundreds of fast heavy footfalls, dry rasping breaths and insect-like clicking, getting closer.'),
  // round 06 (B-46, note 1: "at the beginning the music is weird. Just use army rushing sound"): the army's rush under the opening, in place of the music
  'sfx-c15r6-rush': take('A vast army charging across an open plain at night toward a castle: hundreds of heavy running feet pounding the earth, armour and blades clattering, rasping breaths and deep guttural war roars, the rolling thunder of the charge coming closer. No music, no speech.'),
  'sfx-c15r6-rush2': take('Field recording of a huge horde of monsters rushing to attack a fortress: a rumbling stampede of hundreds of heavy feet on hard ground, weapons and plates rattling, hoarse rasping and roaring from many throats, an unbroken charge. No music, no talking.'),
  'sfx-c15r4-feet': take('Close Foley: a dozen soldiers in armour running along a stone castle wall-walk, boots slapping on stone, mail and plates rattling, one passing close by.'),
  'sfx-c15r4-nock': take('Close Foley: several archers on a castle wall pull arrows out of leather quivers and nock them on their bowstrings: the rasp of shafts on leather, soft wooden clicks of nocks on strings.'),
  // VII.7 the boy's shot, the volley, the cheer
  'sfx-c15r4-draw': take('Close Foley: one wooden longbow drawn slowly to full draw, the wood creaking and the string straining, held tight.'),
  'sfx-c15r4-loose': take('Close Foley: one longbow string released with a sharp twang and the arrow whooshing away fast.'),
  'sfx-c15r4-thock': take('An arrow striking a body hard at a distance: one dull heavy thock, then a body falling onto wet grass.'),
  'sfx-c15r4-volley': take('A line of archers on a wall all loosing at once: many bowstrings twanging close together, then a cloud of arrows hissing away through the air.'),
  'sfx-c15r4-rain': take('A volley of arrows falling on a crowd in a field: many arrows whistling down and thudding into earth and bodies, one after another.'),
  'sfx-c15r4-cheer': take('A group of soldiers on a castle wall give one fierce short battle cheer together, deep rough male voices roaring in triumph.'),
  // (the listener scored the first volley takes 3 and 2: a catapult and one lone arrow; asked again, new ids)
  'sfx-c15r4-volley2': take('Twenty archers on a castle wall release their arrows one after another within two seconds: a quick ragged ripple of many bowstring twangs, then dozens of arrows hissing away together.'),
  // VII.8 volley after volley, the fire arrows, the roofs
  'sfx-c15r4-volleys': take('Volley after volley of arrows shot from castle walls: waves of bowstrings and the long hiss of arrows flying out into the dark, again and again.'),
  'sfx-c15r4-volleys2': take('A long rolling barrage of arrows from castle walls: ripple after ripple of many bowstrings twanging, and a constant rushing hiss of hundreds of arrows flying overhead, for several seconds.'),
  'sfx-c15r4-fire': take('Flaming arrows flying overhead through the night air: the fluttering roar of fire on each shaft tearing past, one after another.'),
  'sfx-c15r4-roofs': take('Fire arrows striking wooden roofs: clay tiles cracking, then dry timber catching fire with a growing crackle that swells into a roar.'),
  // VII.9 the blink and the fights on the wall
  'sfx-c15r4-blink': take('A short sharp rush of displaced air, a deep whump and a crackle, like something appearing out of nowhere.'),
  'sfx-c15r4-steel': take('Close Foley: two swords clashing hard, a bright ringing steel-on-steel clang, then a scrape of blades.'),
  'sfx-c15r4-board': take('Close Foley: a heavy sword blade striking a wooden shield with a deep crack of wood, then a second hit.'),
  'sfx-c15r4-bash': take('Close Foley: a wooden shield driven hard into a body, a heavy dull thump and a grunt of breath knocked out.'),
  'sfx-c15r4-splash': take('A heavy body falling from a great height into a deep moat: one huge splash and water crashing down after it.'),
  'sfx-c15r4-wall': take('A desperate fight on top of a castle wall at night: men shouting and grunting with effort, swords clashing on swords and shields, a scream cut short.'),
  'sfx-c15r4-cry': take('A soldier struck down in battle: one short pained cry that is cut off, then he falls onto stone.'),
  // VII.10 the emperor, the signal fire; VII.11 the beacon
  'sfx-c15r4-hiss': take('Arrows hissing past very close in the dark, one after another, whipping by the ears.'),
  'sfx-c15r4-brazier': take('Burning torches thrust into a big iron brazier full of oil: a sudden whoosh as it catches and a deep roar of flames.'),
  'sfx-c15r4-beacon': take('A great beacon fire on a mountaintop catching at night: a slow rising whoosh of flame that grows into a deep steady roar, wind around it.'),
};
