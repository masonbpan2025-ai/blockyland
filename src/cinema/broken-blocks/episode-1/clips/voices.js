// The Age of Broken Blocks, episode 1 (Ashes of the Oath), the rebuild's own lines module: the voices of the clips
// (`clips/clipNN.js`) that are not yet in the recordings, and the voice of every character who speaks in them.
// Never the old episode's story module (NOTES.md B-01): nothing here was read in or copied from it.
//
// How a clip's voices are made (ANNOTATED_COMMON.md §10, "Sound"; film/README.md general guideline 14):
//  1. A character's voice is chosen once for the whole movie, by audition (`AUDITION` below, played by
//     `clips/voiceAudition.mjs`): two or three OpenRouter speech models and voices on a short take of the character's
//     own line, scored by a listening model, and the choice written into `VOICES` with its reason and into
//     CONTINUITY.md §4.4.
//  2. A new line gets a NEW id here (never an id that already has a recording: the recordings the earlier cut made stay
//     as they are, `public/cinema-broken-g4/audio/`, and the clips reuse them by their ids; `REUSED` lists them).
//  3. `node scripts/narrate-claude.mjs broken-blocks-1-clips --tts=openrouter <id> ...` records it: one trimmed 48 kHz
//     wav per line beside the earlier ones, and its entry in `manifest.json` (merged, never replaced).
//
// A line with words is a story line in its clip's `LINES` (subtitled, with `start`); a sound without words (a bark, a
// grunt, a cry) is not subtitled: the clip's soundtrack plays it at its cue (`clips/sound.js`).

/** The series' acting direction, given with every line (src/cinema/broken-blocks/GUIDELINE.md §5) */
export const GM_STYLE = 'voice-acting in an epic fantasy animated series made of blocks, like a grand historical drama with sharp political comedy; clear emotions and crisp comic timing.';
export const SPEAK = 'en';

/**
 * One entry per voice. The default model is Google's Gemini 3.8 Flash TTS through OpenRouter (`gm`: its voice);
 * `model` (an OpenRouter speech model id) and `voice` choose another (narrate-claude.mjs). `gmAge`: who is speaking, in
 * a few words; `persona`: the name (before the colon) and the character. `why`: the reason for the choice (the
 * audition, EP/sound/<clip>/audition/).
 */
export const VOICES = {
  // the narrator: one voice through the film (general guideline 14). The earlier cut's 44 narrator lines (ids n-...) are
  // this voice, and clip 1's picture is timed on them. The audition of 2026-12-03 (clip 1, n-five): the listening model
  // preferred ElevenLabs v4 `george` (mean 9 of 10; Charon 5.7, "guttural"); changing the narrator means every n- line
  // again under new ids and every clip re-timed: the user's call (EP/sound/clip01/SOUND.md)
  narrator: { gm: 'Charon', gmAge: 'a deep-voiced epic storyteller', persona: 'The narrator: a grave, unhurried chronicler of the age of broken blocks, telling it over the whole world',
    why: 'the voice of every narrator line already recorded, kept for continuity until the user chooses (audition 2026-12-03)' },
  // Warlord Ignis: his five recorded lines are this voice (Gemini Alnilam, "a stern pillager warlord"); his bark keeps it
  ignis: { gm: 'Alnilam', gmAge: 'a stern pillager warlord', persona: 'Warlord Ignis of the Redstone Legion: clipped, commanding, a ruthless militarist with a face like a shut gate; he respects only strength and discipline',
    why: 'the voice of his recorded lines; the audition kept Gemini 3.8 Flash for the bark' },
  // the Legion's men, each his own voice, layered into one grunt by the clip's soundtrack (sound.js `crowd`). Seed-TTS 3.0
  // (ByteDance, through OpenRouter; $0.00002 a character), the written direction: the audition of 2026-12-03 heard one
  // clipped "Hut!" from its six voices layered (0.32 s loud; mean score 8 of 10), as good as Seed Audio 1.5's crowd in
  // one prompt (8.7) whose shout stays loud for 1.04 s, twice the direction's length, over the narrator's "Legion"
  ...Object.fromEntries(['marcus', 'bruce', 'russell', 'ronald', 'glen', 'david'].map((n, k) => [`legion${k + 1}`, {
    model: 'bytedance-seed/seed-tts-3-0', voice: `multi_male_${n}_v3_uranus_bigtts`, direct: 'instructions',
    gmAge: 'a Qin crossbowman in the ranks', persona: 'A Redstone Legion crossbowman: drilled, hard, one of a hundred',
    why: 'audition 2026-12-03 (clip 1): one clipped syllable, steady pitch, cheapest of the two best' }])),
  // Old George of Jin and Tusker-Khan (clip 2, I.7: a huff and a snort, no words). Their recorded lines (george-gift,
  // george-ate, george-ride, george-go; tusker-shiny, tusker-you, tusker-decide) are Gemini Schedar and Zubenelgenubi
  // (GUIDELINE.md §5), and a voice that has recordings keeps it (CONTINUITY §4.4). The audition of 2026-12-03 (clip 2):
  // EP/sound/clip02/audition/ and SOUND.md
  george: { gm: 'Schedar', gmAge: 'an exasperated old regent', persona: 'Old George, lord of Jin: an old regent, proud, stubborn and easily put out, who has shared his realm with a piglin for far too long',
    why: 'the voice of his recorded lines, and the best of the audition of 2026-12-03 (clip 2) for the huff: mean 8.7 (Seed-TTS 3.0 godfather 7.7, ElevenLabs v4 bill 4.7, a blown "pff")' },
  tusker: { gm: 'Zubenelgenubi', gmAge: 'a towering grunting piglin gold-lord', persona: 'Tusker-Khan, lord of Jin beside George: a huge piglin gold-lord, blunt and proud, who answers an insult with his snout',
    why: 'the voice of his recorded lines (kept, the rule for a voice with recordings); the audition of 2026-12-03 (clip 2): ElevenLabs v4 adam scored 9 but ran 1.4 s, Seed-TTS 3.0 spelled the letters out (1), his own voice 4 on "Hrrnk!" and 7.7 on "Snrrk!"; the recording used is tusker-snort-3 (the listener: 9 and 9, a wet pig snort, 0.65 s)' },
  // clip 3 (I.9, I.10): the court, no named character. The giggler (courtier 3, a young woman on the west side step) and
  // three of the front row who gasp (Aoede, Umbriel, Despina: two women and a man), new speakers proposed by the plan
  // (clip03/ANNOTATED_STORY.md §6.7) and auditioned 2026-12-03 (EP/sound/clip03/audition/); the choice is in `why`
  giggler: { model: 'bytedance-seed/seed-tts-3-0', voice: 'multi_female_emosarah_v3_uranus_bigtts', direct: 'instructions', gm: 'Leda', gmAge: 'a young lady of the court', persona: 'A young courtier of the Hallowed Citadel: silly, nervous, quick to laugh at the wrong moment and quicker to regret it',
    why: 'audition of 2026-12-03 (clip 3, "Hee-hee!"): Seed-TTS 3.0 emosarah 9.7 (9, 10, 10: "a high, nervous two-note giggle that cuts off abruptly"); Seed-TTS lisaamused 5.3 (a relaxed snicker), ElevenLabs v4 lily 3.7 (a throat clear first, 3.3 s), the plan\'s Gemini Leda 1.3 (a choked gasp). A new speaker, so no recordings to keep (`gm` is the plan\'s, unused)' },
  ...Object.fromEntries([['court1', 'Aoede', 'a lady of the court'], ['court2', 'Umbriel', 'a gentleman of the court'], ['court3', 'Despina', 'an older lady of the court']].map(([k, gm, age]) => [k, {
    gm, gmAge: age, persona: 'A courtier in the front row of the Hallowed Citadel\'s court: silks and good manners, no courage at all',
    why: 'the plan\'s three voices, kept by the audition of 2026-12-03 (clip 3, "Hhh!", the three layered): mean 10 (10, 10, 10: "a clean, unvoiced, startled inward gasp"); Seed-TTS 3.0 sarah, ryan, kate 5 (a nasal sniff), ElevenLabs v4 jessica, brian, alice 2.3 (theatrical, voiced, 1.7 s)' }])),

  // clip 6 (III.1-III.3): Young Aurelian, the old emperor's son: the user (B-19) wants him a different voice from `emperor` (the Old Emperor of clips 1-4)
  'young-emperor': { gm: 'Achird', gmAge: 'a vain, spoiled young man who has just been crowned', persona: 'Young Aurelian, the new emperor: vain and spoiled, pompous when he tries to sound royal, petulant and lazy otherwise, loves feasts and dancing and hates being bothered' },
  // clip 6 (III.2): Commander Bram, who warns the emperor at the feast; his voice is the plan's (GUIDELINE.md section 5: Iapetus), as his recorded line `bram-warn` was
  bram: { gm: 'Iapetus', gmAge: 'a grizzled Praetorian commander', persona: 'Commander Bram: honest, steady, battle-scarred legion commander; urgent and heroic' },
  // clip 5 (II.4): Old Pell's hum in his own voice (his lines pell-forty and pell-shine were recorded in it: Gemini Algenib)
  pell: { gm: 'Algenib', gmAge: 'an old beacon keeper', persona: 'Old Pell: warm, gravelly beacon keeper for forty years; comically eager to light it, wise and sad at the end' },
  // clip 12 (V.19): Aaron of Yan, his changed line in the voice his recorded lines have (GUIDELINE.md section 5: Gemini Orus)
  aaron: { gm: 'Orus', gmAge: 'a grim northern vanguard captain', persona: 'Aaron, lord of Yan and the Frost-Iron Vigil: a grim northern captain of few words, worn to the bone after a night in the saddle' },
  // clip 12 (V.16, V.15, V.21): Selene and Florin in the voices of GUIDELINE.md section 5 (consort: Gemini Despina; florin: Gemini Fenrir)
  consort: { gm: 'Despina', gmAge: 'an icy, aristocratic consort', persona: 'Consort Selene: cold, proud and beautiful, who has never once laughed at court' },
  florin: { gm: 'Fenrir', gmAge: 'a round, flustered merchant prince', persona: 'Lord Florin of the Gilded Maritime: a plump, flustered merchant prince in his nightshirt, easily put upon' },
  // clip 12 (V.15, CROWD: the armies' confused shouting): four soldiers of the five armies, layered at mix time (Seed Audio's crowd came out children twice)
  ...Object.fromEntries([['shout1', 'Sadaltager', 'a soldier of the five armies'], ['shout2', 'Iapetus', 'a sergeant of the five armies'], ['shout3', 'Algenib', 'an old soldier of the five armies'], ['shout4', 'Umbriel', 'a young soldier of the five armies']].map(([k, gm, age]) => [k, { gm, gmAge: age, persona: 'One of thousands of soldiers milling before a city gate at dawn when the animals of the armies run wild among them' }])),
  // clip 4 (I.13-I.15): the emperor's laugh in his own recorded voice (k-oath, Gemini Puck: GUIDELINE.md §5), kept; the
  // hall's cheer, six of the court and the Praetorians layered at mix time (new speakers: the clip 4 audition, `why`)
  emperor: { gm: 'Puck', gmAge: 'a vain, spoiled young emperor', persona: 'Emperor Aurelian of the Hallowed Citadel: young, vain and spoiled, delighted by every show put on for him, and by himself' },
  // clip 15 (VII.6-VII.9): the Praetorian sergeant on the wall, his own voice (the audition of 2026-12-08, EP/sound/clip15/audition/)
  sergeant: { gm: 'Gacrux', gmAge: 'a hoarse, battle-hardened Praetorian sergeant', persona: 'A Praetorian sergeant on the citadel wall: a hoarse veteran with a voice like gravel, bellowing orders over a battle' },
  ...Object.fromEntries([['cheer1', 'Orus', 'a Praetorian guardsman'], ['cheer2', 'Iapetus', 'a Praetorian guardsman'], ['cheer3', 'Algenib', 'a Praetorian guardsman'],
    ['cheer4', 'Sadaltager', 'a gentleman of the court'], ['cheer5', 'Kore', 'a lady of the court'], ['cheer6', 'Autonoe', 'a lady of the court']].map(([k, gm, age]) => [k, {
    gm, gmAge: age, persona: 'One of the court and the Praetorians in the Hallowed Citadel\'s throne hall, cheering the emperor with a hundred others' }])),
  // clip 15, round 03 (B-39: made from the story alone): the Praetorian sergeant on the south wall, auditioned anew (EP/sound/clip15/audition/)
  'wall-sergeant': { gm: 'Algieba', gmAge: 'a hoarse, battle-hardened Praetorian sergeant', persona: 'A Praetorian sergeant on the south wall of the Hallowed Citadel at dusk: a hoarse veteran, voice like gravel, bellowing orders down the wall over alarm bells and a charging horde' },
  // clip 15, round 04 (B-43: made again from the story alone): the Praetorian sergeant on the south wall, auditioned anew (EP/sound/clip15/audition/)
  'siege-sergeant': { gm: 'Enceladus', gmAge: 'a hoarse, battle-hardened Praetorian sergeant', persona: 'A Praetorian sergeant on the south wall of the Hallowed Citadel at dusk: a scarred veteran with a voice like gravel, bellowing orders down the wall over the alarm bells and a charging horde' },
  // clip 17 (VII.18): Lord Vesper, the Pale Chancellor: the voice of his earlier recordings (g-plan, g-light), GUIDELINE.md section 5
  vesper: { gm: 'Algieba', gmAge: 'a pale, oily court chancellor', persona: 'Lord Vesper, the Pale Chancellor: a pale, oily, greedy courtier, a coward when the danger is his own' },
};

/** The mood of each scene (a clip's `scene` names) */
export const MOODS = {
  siege: 'The siege of the Hallowed Citadel at dusk: alarm bells, a horde of tall black creatures charging across the plain at the walls, archers at the battlements, fire in the sky. Desperate, heroic, thunderous.',
  empire: 'The Hallowed Citadel and the empire around it: decades of peace and prosperity, then the funeral of the old emperor and the laurel passing to his son.',
  garden: 'The East Garden of the Hallowed Citadel in the afternoon sun: long tables of cake, melons and roast meat, courtiers in coloured silks dancing in a ring round a fountain, a lute, a pipe and a hand drum playing, the young emperor dancing in the middle with his laurel slipping over one eye. A comedy; then a messenger runs in with the first warning of war, and the emperor will not hear it.',
  peak: 'The Great Beacon, a stone tower on the summit of a mountain above the Hallowed Citadel: an old keeper alone with his beacon at sunset, high wind, the whole land spread below him.',
  qin: 'Qin, the volcanic west: a hundred crossbowmen in charcoal and red drawn up on a parade ground of red sand before a blackstone fortress, lava glowing in channels between the mesas; their warlord stands before them. Discipline, menace, heat.',
  jin: 'Jin, the north: a stout citadel of copper battlements and purple banners, its forges ringing. At the top of the keep\'s steps its two lords, an old human regent and a huge piglin, stand side by side pointing in opposite directions, in the middle of an old quarrel. A comic beat.',
  hall: 'Oath Day in the Hallowed Citadel: the open throne hall of marble under a crimson canopy, a young emperor on his golden throne, the court in coloured silks crowding the steps either side. The five warlords come up one by one to present their gifts, each a little threat dressed as a courtesy. A comedy of manners with a cold edge.',
  avenue: 'Oath Day, noon: the lords walk away down the Hallowed Citadel\'s long marble avenue between the banners, a light wind, the hall\'s cheer dying behind them.',
};

/** An acting note per line id */
export const ACT = {
  // the user (2026-12-09, B-57): Young Aurelian's lines in clips 8, 11, 13, 15 and 18 were his father's takes (Gemini Puck);
  // recorded again in his own voice (`young-emperor`, Achird, B-19) under new ids, each near the old take's length
  'k-light-2': 'A spoiled young emperor in his throne hall at night, told the beacon is only for real danger: he cuts the warning off, imperious and petulant, slapping down every word. "I am the High Emperor!" grand and offended; "My beacon, my rules." smug; "Light it!" a snapped command. All of it in about five and a half seconds.',
  'k-joke-2': 'Delighted with himself, laughing down from a gatehouse at five exhausted armies that rode all night for nothing: a big pleased "Hahaha!", then "Surprise!" sing-song, then "Thanks for the morning cardio, everyone!" bright and mocking. All of it in about four and a half seconds.',
  'k-dawn-laugh': 'A vain young emperor on a gatehouse at dawn laughs down at the half-filled plain below, pleased with his trick a second time: one short, bright, self-satisfied laugh, "Ha-ha-ha!", three quick bursts and done. About one second.',
  'k-help-2': 'Panicked, his voice cracking: a vain young emperor on a burning wall, shadow creatures pouring over the battlements, shrieks the order and then begs. "Light the Great Beacon!" high and frantic, "Call the five realms!" faster, "Save me!" cracking into a plea. All of it in about three and a half seconds.',
  'k-why-2': 'Broken and bewildered: a young emperor at night on a mountain path, his city burning below, the great beacon blazing above him and nobody coming. Quiet, his voice small and shaking. "The beacon is lit..." trailing off, then "why did no one come?" almost a child asking. About three and a half seconds.',
  // clip 15, round 03 (VII.6, VII.7, VII.9): the sergeant's orders, CROWD cues with words, subtitled (clip15/STORY.md)
  'c15r3-walls': 'A hoarse veteran sergeant on a castle wall at dusk, alarm bells ringing, a horde charging across the plain below: he bellows the order down the line to the soldiers running up, loud, raw and commanding, not panicked. Three words, under one and a quarter seconds.',
  'c15r3-draw': 'The same sergeant at the parapet, the enemy a hundred paces off and coming at a run: one barked word, hard and steady, the archers’ signal to draw. Loud, under half a second.',
  'c15r3-loose': 'The same sergeant after a held breath: the signal to shoot, one sharp explosive word, loud and fierce. Under half a second.',
  'c15r3-swords': 'The same sergeant, shocked: dark enemies have just appeared out of thin air among his archers on the wall. He yells the alarm, then the order, raw and urgent, almost a scream. Under one and a half seconds.',
  // clip 15 (VII.6-VII.9): the sergeant's orders, shouted down the wall (CROWD cues with words, subtitled: STORY.md C14)
  'c15-walls': 'A sergeant on a castle wall at dusk as the alarm bells ring and an enemy horde charges across the plain: he bellows the order down the line, loud, hoarse and urgent, every man must hear it over the bells. Under one second.',
  'c15-draw': 'The same sergeant at the parapet, the enemy a hundred paces off: one barked word, hard and level, the archers\' signal to draw their bows. Short and loud, under half a second.',
  'c15-loose': 'The same sergeant after a held breath: the signal to shoot, one sharp explosive word, loud. Under half a second.',
  'c15-swords': 'The same sergeant, shocked: enemies have just appeared out of thin air among his archers on the wall. He yells the alarm, then the order, raw and urgent, almost a scream. Under one and a half seconds.',
  // clip 17, round 01 (VII.16-VII.21): the sergeant in the passage, Vesper on the steps, Bram's oath, his cry and his last breath
  'c17-shields': 'The same scarred sergeant, just thrown down on his back by the bursting gate and up again in the passage, the enemy pouring in through the gap: one bellowed word to his men to close up, shield to shield. Loud, hoarse, furious. Under one second.',
  'c17-lock': 'The same sergeant, as a giant enemy lord ducks in through the broken gate: he yells to the two men in front of him to lock their shields together, urgent and raw, almost desperate. Under one second.',
  'g-emeralds': 'On his knees on marble steps in a burning city, scrabbling with both hands for spilled emeralds: a thin, frightened, greedy whimper, breathless and half sobbing, clutching at them. About two seconds.',
  'b-oath': 'Wounded, his shield arm hanging useless, he has just got up alone in a broken gate in front of a giant: hoarse, quiet and certain through the pain, not a shout; two short steady sentences. About three and a half seconds.',
  'b-cry': 'The same wounded commander charges a giant alone: one hoarse, ragged battle cry torn out of him, an open "Aaagh!", no words. About one second.',
  'b-breath': 'The same commander, struck down, on his knees: his last breath going out of him, one soft broken exhale, almost silent, no word. Under one second.',
  // clip 16, round 01 (VII.14, VII.15): the sergeant at the gate, CROWD cues with words, subtitled (clip16/STORY.md)
  'c16-brace': 'A scarred veteran sergeant inside a castle gate passage at night, a battering ram has just slammed into the oak gate in front of him: he barks one hard order down the line of shield-men beside him, loud, hoarse, urgent. Under one second.',
  'c16-hold': 'The same sergeant, his shoulder against the shaking gate between two blows of the ram: he shouts to his men through gritted teeth, strained and hoarse, almost desperate but still commanding. Under two seconds.',
  // clip 15, round 04 (VII.6, VII.7, VII.9): the sergeant's orders, CROWD cues with words, subtitled (clip15/STORY.md)
  'c15r4-walls': 'A scarred veteran sergeant on a castle wall at dusk, alarm bells ringing, a horde charging across the plain below: he bellows the order down the wall to the soldiers running up behind him. Loud, raw and commanding, not panicked. Three words, about one second.',
  'c15r4-draw': 'The same sergeant at the parapet, the enemy charging at the moat: one barked word down the line of archers, hard and level, the signal to draw. Loud, under half a second.',
  'c15r4-loose': 'The same sergeant after a held breath: the signal to shoot, one sharp explosive word, loud and fierce. Under half a second.',
  'c15r4-swords': 'The same sergeant, shocked: dark enemies have just appeared out of thin air on the wall among his archers. He yells the alarm, then the order, raw and urgent. Under one and a half seconds.',
  'k-new-heir-2': 'On a dais, addressing his full court. He is smug and theatrical, using his announce-to-the-court voice, clearly savoring Empress now and Valen. Two declarations with a short breath between them. Keep the whole proclamation under five and a half seconds.',
  'k-thousand-2': 'He has exhausted his ideas, then decides to turn his irritation into a grand, reckless offer. The first question goes to Selene, Fine is an abrupt decision, then he projects the offer to the courtiers. Clear and quick, all of it under five and a half seconds.',
  // clip 18 (VII.27, VII.28), second pass: the changed line again under a new id (`n-king-dies` is the old words), and the new one
  'n-king-dies-2': 'Solemn and tragic, like the tolling of a great bell, spoken into darkness: a chronicler telling the death of an emperor and his young heir. One long sentence, unhurried, each name weighed, the last words falling slowly.',
  'n-selene-taken': 'Quiet, almost tender: a chronicler speaking softly of a woman who laughed only once, carried off into the dark. One sentence, unhurried, the last words trailing away.',
  'n-old-emperor': 'A chronicle turning a page: calm and sweeping, telling decades of peace in one breath; then "Then" a little graver as the old emperor passes away, and a small lift at the end as his son takes the throne.',
  'k-tomorrow-2': 'Lazy and dismissive, waving it away: "Mm." a bored hum, then "Put them on the Thursday schedule." airily, without even looking up, the sing-song of a spoiled young man who is busy dancing.',
  // clip 6 (III.1, III.2): the two lines whose words changed, recorded anew under new ids (the old takes stay)
  'n-young-king-2': 'Light, with a dry smile: a chronicler amused by a young emperor who would rather feast and dance than rule. Two sentences, a small pause between them; unhurried, the second a little drier than the first.',
  // (bram-warn-2 has a 1.1 s silence after "Majesty," and another before "Glowing blue ribs!": a tighter take, one rush)
  'bram-warn-3': 'Out of breath, just arrived at a run, a grizzled commander on one knee gasps the whole warning in one rush with hardly a pause, the words tumbling over each other, panting, "Glowing blue ribs!" the most frightened of them. Loud enough to carry over music.',
  'bram-warn-2': 'Urgent and out of breath, just arrived at a run: a grizzled commander kneeling before his emperor, gasping out the warning in one rush, the words tumbling, "Glowing blue ribs!" the most frightened of them. Loud enough to carry over music.',
  // clip 5 (II.4): Old Pell hums to himself as the sun goes down
  ...Object.fromEntries(['pell-hum-5', 'pell-hum-6', 'pell-hum-7', 'pell-hum-8'].map(id => [id, 'The same old beacon keeper as when he talks: the same warm, gravelly voice at the very same pitch as his speaking voice, not deeper, not a growl. He hums a little tune to himself with his lips closed, four or five notes rising and falling like a half-remembered folk song, gently, content, a little wistful. Only humming, no words, no sigh.'])),
  ...Object.fromEntries(['pell-hum', 'pell-hum-2', 'pell-hum-3', 'pell-hum-4'].map(id => [id, 'An old man alone on a mountain at sunset hums quietly to himself with his lips closed: a slow, low, wordless tune of four or five notes, warm, a little tuneless, a little wistful. "Mm-mm-mmm...". Only humming, not words, not a sigh. About a second and a half.'])),
  'ignis-bark': 'One short barked command to the ranks behind him: a single hard syllable from the chest, no word, like a drill order. A sharp attack, clipped, over in less than half a second. Not a laugh, not a cough.',
  ...Object.fromEntries([1, 2, 3, 4, 5, 6].map(k => [`legion-grunt-${k}`, 'One short grunt of effort, shouted in unison with a hundred men as they snap their crossbows up: a hard breath from the chest, clipped, steady in pitch, not a word. Over in less than half a second.'])),
  'george-huff': 'One indignant huff through the nose, the breath cut off short: an old man who will not hear another word of his partner\'s nonsense. A closed-mouth "hmph", no word, not a laugh, not a cough. Over in less than half a second.',
  'tusker-snort': 'One low, wet snort back through the snout, like a huge pig answering an insult: a rough nasal blast, no word, not a laugh, not a cough. Over in about half a second.',
  ...Object.fromEntries(['tusker-snort-2', 'tusker-snort-3'].map(id => [id, 'The snort of a pig, not a human sound: one short blast of air forced out through the snout with the mouth shut, rough and wet, rattling in the nostrils, like a huge boar snorting at an insult. Not a hum, not a grunt, not a word. Over in about half a second.'])),
  // clip 3 (I.9): after Ignis's "...Mostly." the emperor's smile falters, and one young courtier laughs out loud
  'court-giggle': 'One giggle, high and nervous, that escapes her before she can stop it: two or three quick breathy "hee" notes, then cut off dead, as if a hand went over her mouth. No word. Over in less than half a second.',
  // clip 3 (I.10): Vira says "My assassin insists you try it", and the front row of the court steps back
  ...Object.fromEntries([1, 2, 3].map(k => [`court-gasp-${k}`, 'One sharp, frightened intake of breath through the teeth, a gasp in, not out: a courtier who has just heard the word "assassin" a few steps from the emperor. No voice, no word, no scream. Over in less than half a second.'])),
  // clip 4 (I.13): Tusker has eaten the crown; "...It was shiny." The emperor bursts out laughing, and the court with him
  'k-laugh': 'He bursts out laughing, delighted and carried away: a young, vain emperor who finds a lord eating his own tribute the funniest thing he has seen all year. A real open laugh from the belly, "Ha! Ha-ha-ha-ha!", rising, no words. About two seconds.',
  ...Object.fromEntries([1, 2, 3].map(k => [`court-laugh-${k}`, 'A courtier in the front row laughing along a beat after the emperor: polite at first, then really amused. A natural open laugh, "ha-ha-ha-ha", no words. Not a giggle, not a scream. About two seconds.'])),
  // clip 4 (I.14): "...you ride to me!", the swords strike the shields, and the hall cheers
  ...Object.fromEntries([1, 2, 3, 4, 5, 6].map(k => [`hall-cheer-${k}`, 'One of a hundred in a great marble hall, cheering the emperor all together: a great, full, proud shout from the chest, steady in pitch, "Hail! Hail the Emperor!". Loud, not a scream, not a laugh. About three and a half seconds.'])),
  // clip 4 (I.15): George and Tusker walking away down the avenue, still at it (indistinct, not subtitled)
  'george-bicker': 'Walking away down the avenue, exasperated, scolding through his teeth at the piglin beside him: low, quick and grumbling, not shouted, the last word cut off. About two and a half seconds.',
  'tusker-bicker': 'Grunting back at George as they walk, muffled and stubborn, his mouth half full: a low, sulky mumble, the last words a little wistful. About two seconds.',
  // (the first takes ran 5.5 s and 4.2 s, twice the 2.5 and 2.25 the avenue has: faster, under new ids)
  'george-bicker-2': 'Muttering fast as he walks away, scolding the piglin beside him through his teeth: quick, low, exasperated, the words tumbling over each other, the last word cut off. All of it in two and a half seconds, no pauses.',
  'tusker-bicker-2': 'A quick, sulky mumble back at George as they walk, mouth half full: low and muffled, the three short bits run together with hardly a breath, the last a little wistful. All of it in two seconds, no long pauses.',
  // (clip 4, round 01 fix, A-04: the laugh as long as the face, about 2.3 s, its last chuckles on his rise; A-01: the
  // gulp in Tusker's own voice, in case no sound model gives a swallow)
  ...Object.fromEntries(['k-laugh-2', 'k-laugh-3'].map(id => [id, 'He bursts out laughing and cannot stop: a young, vain emperor who finds a lord eating his own tribute the funniest thing he has ever seen. A big open laugh from the belly, "Ha! Ha-ha-ha-ha! Ha-ha...", rising, then rolling on in smaller chuckles that die away as he gets to his feet. No words. About two and a quarter seconds in all.'])),
  'tusker-gulp': 'One big, wet, guilty swallow, mouth shut: a huge piglin gulping down a mouthful of gold so nobody sees it. A click in the throat, then a low "glk" falling in pitch. Not a word, not a grunt, not a cough. Over in a third of a second.',
  // clip 12 (V.19): the line whose words changed ("Nine days" became "All night"), recorded anew under a new id (the old take stays)
  'aaron-snow-2': 'Flat and exhausted, a northern captain who rode all night through a blizzard and finds it was for a joke: low, dry, bitter, barely moving his mouth. Two short sentences with a tired pause between them; the second dead flat. All of it under three and a half seconds.',
  'c12-shout-1': 'A soldier in a crowd of thousands, shouting in confusion as animals run wild through the ranks at dawn: loud, startled and quick, half-swallowed by the din. Under one and a half seconds.',
  'c12-shout-2': 'A soldier in a crowd of thousands, shouting in confusion as animals run wild through the ranks at dawn: loud, startled and quick, half-swallowed by the din. Under one and a half seconds.',
  'c12-shout-3': 'A soldier in a crowd of thousands, shouting in confusion as animals run wild through the ranks at dawn: loud, startled and quick, half-swallowed by the din. Under one and a half seconds.',
  'c12-shout-4': 'A soldier in a crowd of thousands, shouting in confusion as animals run wild through the ranks at dawn: loud, startled and quick, half-swallowed by the din. Under one and a half seconds.',
  // clip 12 (V.15-V.21): Selene's first laugh, the emperor's whoop, his line and his laugh in Young Aurelian's voice (B-19), Florin's yelp and splutter
  's-laugh-2': 'A cold, proud consort who has never once laughed is caught off guard: a small surprised snort escapes through her nose, she presses her lips shut, a second snort bursts out, then she breaks into helpless, bright, breathless laughter she cannot stop, gasping between peals. About four seconds in all.',
  's-laugh-3': 'A proud, icy young woman who never laughs loses control: one stifled snort through the nose, then another, then she doubles over in helpless, ringing, tearful laughter, high and bright, unable to stop. About four seconds.',
  'k-whoop': 'A vain young emperor whoops in triumph as he jumps up: one loud, delighted \"Ha-HA!\" and a whooping \"Whoo-hoo!\", like a spoiled boy who has just won a bet. Under one and a half seconds.',
  'k-laughed-2': 'Triumphant and giddy, pointing across the battlement: \"She laughed!\" bursts out of him, delighted; then a grand, pompous royal command to his chancellor. Quick and bright, all of it under four and a half seconds.',
  'k-cackle': 'Still laughing, carried away: a young, vain emperor who finds the lords dripping and humiliated below the funniest thing he has ever seen; giddy, wheezing peals of laughter that roll on. About two and a half seconds.',
  'florin-whoa': 'A plump, flustered merchant prince teetering backwards on the edge of a moat, his arms windmilling: a rising, panicked \"Whoa, whoa, whoaaa!\" that breaks into a yelp. About one and a half seconds.',
  'florin-splutter': 'Hauling himself out of a moat, soaked to the skin: he spits out a mouthful of water, \"Pthh!\", then splutters a miserable, wet, indignant grumble. Under one and a half seconds.',
  ...Object.fromEntries(['k-laugh-4', 'k-laugh-5'].map(id => [id, 'He bursts out laughing: a young, vain emperor delighted by a lord eating his own tribute. A big open laugh from the belly, "Ha! Ha-ha-ha-ha-ha!", five or six quick bursts, the last ones smaller, then he stops. No words. Two seconds in all, never longer than two and a half.'])),
};

/**
 * The lines this module voices: only the new ones. `{ id, who, scene, en, say? }` (`say`: what is spoken when it is not
 * `en`, for a sound without words; `en` is what the clip's STORY.md says is heard). Not subtitled unless the clip's own
 * `LINES` carries it.
 */
export const LINES = [
  // B-57 (2026-12-09): Young Aurelian's own voice for the lines that were his father's takes (k-light, k-joke, k-laugh, k-help, k-why)
  { id: 'k-light-2', who: 'young-emperor', scene: 'hall', clip: 8, en: 'I am the High Emperor! My beacon, my rules. Light it!' },
  { id: 'k-joke-2', who: 'young-emperor', scene: 'gate', clip: 11, en: 'Hahaha! Surprise! Thanks for the morning cardio, everyone!' },
  { id: 'k-dawn-laugh', who: 'young-emperor', scene: 'gate', clip: 13, en: 'Ha-ha-ha!', words: false },
  { id: 'k-help-2', who: 'young-emperor', scene: 'siege', clip: 15, en: 'Light the Great Beacon! Call the five realms! Save me!' },
  { id: 'k-why-2', who: 'young-emperor', scene: 'peak', clip: 18, en: 'The beacon is lit... why did no one come?' },
  // clip 17, round 01 (clip17/STORY.md): the sergeant's orders (CROWD with words, subtitled), Vesper, Bram
  { id: 'c17-shields', who: 'siege-sergeant', scene: 'siege', clip: 17, en: 'Shields!' },
  { id: 'c17-lock', who: 'siege-sergeant', scene: 'siege', clip: 17, en: 'Lock shields!' },
  { id: 'g-emeralds', who: 'vesper', scene: 'siege', clip: 17, en: 'My emeralds... my emeralds!' },
  { id: 'b-oath', who: 'bram', scene: 'siege', clip: 17, en: 'I swore an oath. Somebody has to keep one.' },
  { id: 'b-cry', who: 'bram', scene: 'siege', clip: 17, en: 'Aaagh!', words: false },
  { id: 'b-breath', who: 'bram', scene: 'siege', clip: 17, en: 'Hhh...', words: false },
  // clip 16, round 01: the sergeant at the gate (CROWD with words, subtitled)
  { id: 'c16-brace', who: 'siege-sergeant', scene: 'siege', clip: 16, en: 'Brace!' },
  { id: 'c16-hold', who: 'siege-sergeant', scene: 'siege', clip: 16, en: 'Hold! Hold the gate!' },
  // clip 15, round 04: the sergeant's orders (CROWD with words, subtitled)
  { id: 'c15r4-walls', who: 'siege-sergeant', scene: 'siege', clip: 15, en: 'To the walls!' },
  { id: 'c15r4-draw', who: 'siege-sergeant', scene: 'siege', clip: 15, en: 'Draw!' },
  { id: 'c15r4-loose', who: 'siege-sergeant', scene: 'siege', clip: 15, en: 'Loose!' },
  { id: 'c15r4-swords', who: 'siege-sergeant', scene: 'siege', clip: 15, en: 'On the wall! Swords!' },
  // clip 15, round 03: the sergeant's orders (CROWD with words, subtitled)
  { id: 'c15r3-walls', who: 'wall-sergeant', scene: 'walls', clip: 15, en: 'To the walls!' },
  { id: 'c15r3-draw', who: 'wall-sergeant', scene: 'walls', clip: 15, en: 'Draw!' },
  { id: 'c15r3-loose', who: 'wall-sergeant', scene: 'walls', clip: 15, en: 'Loose!' },
  { id: 'c15r3-swords', who: 'wall-sergeant', scene: 'walls', clip: 15, en: 'On the wall! Swords!' },
  // clip 12, V.15 (CROWD: the armies' confused shouting; layered, not subtitled)
  { id: 'c12-shout-1', who: 'shout1', scene: 'gate', clip: 12, en: "Hey! Hey! Get back!", words: false },
  { id: 'c12-shout-2', who: 'shout2', scene: 'gate', clip: 12, en: "Hold the line! Hold it!", words: false },
  { id: 'c12-shout-3', who: 'shout3', scene: 'gate', clip: 12, en: "Whoa! Whoa there!", words: false },
  { id: 'c12-shout-4', who: 'shout4', scene: 'gate', clip: 12, en: "Look out! It’s loose!", words: false },
  // clip 12, V.15-V.21: Selene's laugh (two takes), the emperor in his own voice from III.1 on (B-19: `k-laughed` was the old voice), Florin's sounds
  { id: 's-laugh-2', who: 'consort', scene: 'gate', clip: 12, en: "Pff... Pfff! Ha... hahahaha! Hahahahaha!", words: false },
  { id: 's-laugh-3', who: 'consort', scene: 'gate', clip: 12, en: "Pfft... pfft! Ahahaha... hahahahaha!", words: false },
  { id: 'k-whoop', who: 'young-emperor', scene: 'gate', clip: 12, en: "Ha-HA! Whoo-hoo!", words: false },
  { id: 'k-laughed-2', who: 'young-emperor', scene: 'gate', clip: 12, en: "She laughed! Chancellor Vesper, pay the thousand emeralds!" },
  { id: 'k-cackle', who: 'young-emperor', scene: 'gate', clip: 12, en: "Ha-ha-ha-ha! Ha-ha-ha-ha-ha!", words: false },
  { id: 'florin-whoa', who: 'florin', scene: 'gate', clip: 12, en: "Whoa, whoa, whoaaa!", words: false },
  { id: 'florin-splutter', who: 'florin', scene: 'gate', clip: 12, en: "Pthh! Pff-bleh...", words: false },
  // clip 12, V.19: Aaron's changed line (STORY.md C3); the earlier `aaron-snow` has the old words
  { id: 'aaron-snow-2', who: 'aaron', scene: 'gate', clip: 12, en: 'All night through the snow. For a laugh.' },
  // clip 15 (VII.6-VII.9): the sergeant's orders (CROWD with words, subtitled: clip15/STORY.md C14)
  { id: 'c15-walls', who: 'sergeant', scene: 'walls', clip: 15, en: 'To the walls!' },
  { id: 'c15-draw', who: 'sergeant', scene: 'walls', clip: 15, en: 'Draw!' },
  { id: 'c15-loose', who: 'sergeant', scene: 'walls', clip: 15, en: 'Loose!' },
  { id: 'c15-swords', who: 'sergeant', scene: 'walls', clip: 15, en: 'On the wall! Swords!' },
  { id: 'k-new-heir-2', who: 'young-emperor', scene: 'hall', clip: 7, en: 'Selene is Empress now! And our young son Valen shall wear the laurel!' },
  { id: 'k-thousand-2', who: 'young-emperor', scene: 'garden', clip: 7, en: 'Still nothing? Fine! A thousand emeralds to whoever makes her laugh!' },
  // clip 6, III.1: the narrator's new line over the empire's prosperity and the funeral (B-16); III.3: Young Aurelian's reply, now in his own voice (B-19)
  // clip 18, VII.27 and VII.28 (clip18/STORY.md): the narrator in the black, and over Selene's going down the mountain
  { id: 'n-king-dies-2', who: 'narrator', scene: 'peak', clip: 18, en: 'In the last hour before dawn, Vex-Ahl struck down both Emperor Aurelian and his young heir Valen.' },
  { id: 'n-selene-taken', who: 'narrator', scene: 'peak', clip: 18, en: 'Selene, who had laughed only once, was carried off into the dark.' },
  { id: 'n-old-emperor', who: 'narrator', scene: 'empire', clip: 6, en: 'For decades, the empire prospered. Then the old emperor passed away, and his son took the throne.' },
  { id: 'k-tomorrow-2', who: 'young-emperor', scene: 'garden', clip: 6, en: "Mm. Put them on Thursday's schedule." },
  // clip 6, III.1 and III.2: the changed lines again with the plan's words (STORY.md); the earlier `n-young-king` and `bram-warn` are the old words
  { id: 'n-young-king-2', who: 'narrator', scene: 'garden', clip: 6, en: 'Young Aurelian had worn the laurel for only a season. He preferred feasts and toga dances to war.' },
  { id: 'bram-warn-3', who: 'bram', scene: 'garden', clip: 6, en: 'Majesty, horned shadow-raiders on the western wastes! Glowing blue ribs!' },
  { id: 'bram-warn-2', who: 'bram', scene: 'garden', clip: 6, en: 'Majesty, horned shadow-raiders on the western wastes! Glowing blue ribs!' },
  // clip 5, II.4: Pell's hum, twice (STORY.md: PELL, no words); candidates under four ids, the mix plays the best two
  ...[['pell-hum-5', 'Mm-hm-hmm, mm-hmm-mmm... hmm-mm.'], ['pell-hum-6', 'Mmm-mm-mmm, mm-hm-mmm-mm... mmm.'], ['pell-hum-7', 'Hm-hm-hmm-hm, hmm-mm-hmmm... hm-mm.'], ['pell-hum-8', 'Mm-mm-mm-mmm, hmm-hmm-hmm... mmm.']].map(([id, say]) => ({ id, who: 'pell', scene: 'peak', clip: 5, en: 'Mm-mm-mmm...', say, words: false })),
  ...[['pell-hum', 'Mm-mm, mmm-mm... mmm.'], ['pell-hum-2', 'Mmm, mm-hmm-mm... mmmm.'], ['pell-hum-3', 'Hmm hmm, hmm-mm-mmm... hmmm.'], ['pell-hum-4', 'Mm-hm-hm-mm, mmm-mmm... mm.']].map(([id, say]) => ({ id, who: 'pell', scene: 'peak', clip: 5, en: 'Mm-mm-mmm...', say, words: false })),
  // clip 1, I.3: under "his Redstone Legion" (STORY.md: IGNIS, no words)
  { id: 'ignis-bark', who: 'ignis', scene: 'qin', clip: 1, en: 'Hah!', words: false },
  // clip 1, I.3: as the crossbows come up (STORY.md: CROWD, the Legion); six men, layered at mix time into one grunt
  ...[1, 2, 3, 4, 5, 6].map(k => ({ id: `legion-grunt-${k}`, who: `legion${k}`, scene: 'qin', clip: 1, en: 'Hut!', words: false })),
  // clip 2, I.7: after "one banner" (STORY.md: GEORGE, no words): an old man's indignant huff
  { id: 'george-huff', who: 'george', scene: 'jin', clip: 2, en: 'Hmph!', words: false },
  // clip 2, I.7: half a second later (STORY.md: TUSKER, no words): a piglin's snort back at him
  { id: 'tusker-snort', who: 'tusker', scene: 'jin', clip: 2, en: 'Snrrk!', words: false }, // the spelling his voice snorts best (audition: tuskerC)
  // (the first recording of tusker-snort came out a human "hm-mm" (the listener: 3 and 4 of 10): two more takes of his
  // voice, under new ids, with a sharper direction; the mix plays the best (clip02.js SOUND))
  { id: 'tusker-snort-2', who: 'tusker', scene: 'jin', clip: 2, en: 'Snrrk!', words: false },
  { id: 'tusker-snort-3', who: 'tusker', scene: 'jin', clip: 2, en: 'Snrrk!', words: false },
  // clip 3, I.9: after "...Mostly." (STORY.md: CROWD, a courtier, no words): one giggle, cut short; the voice and the
  // spelling are the audition's (EP/sound/clip03/SOUND.md)
  { id: 'court-giggle', who: 'giggler', scene: 'hall', clip: 3, en: 'Hee-hee!', words: false },
  // clip 3, I.10: on "assassin" (STORY.md: CROWD, the court, no words): three of the front row, each a sharp intake of
  // breath, layered at mix time into the row
  ...[1, 2, 3].map(k => ({ id: `court-gasp-${k}`, who: `court${k}`, scene: 'hall', clip: 3, en: 'Hhh!', words: false })),
  // clip 4, I.13: after "...It was shiny." (STORY.md: the emperor bursts out laughing; the court laughs with him)
  { id: 'k-laugh', who: 'emperor', scene: 'hall', clip: 4, en: 'Ha! Ha-ha-ha-ha!', words: false },
  ...[1, 2, 3].map(k => ({ id: `court-laugh-${k}`, who: `court${k}`, scene: 'hall', clip: 4, en: 'Ha-ha-ha-ha!', words: false })),
  // clip 4, I.14: after the swords strike the shields (STORY.md: CROWD, the hall cheers; indistinct in the mass)
  ...[1, 2, 3, 4, 5, 6].map(k => ({ id: `hall-cheer-${k}`, who: `cheer${k}`, scene: 'hall', clip: 4, en: 'Hail! Hail the Emperor!' })),
  // clip 4, I.15: down the avenue, the two of them bickering (indistinct, overlapping; not subtitled)
  { id: 'george-bicker', who: 'george', scene: 'avenue', clip: 4, en: 'A whole crown, Tusker! A whole crown, you great gilded pig—' },
  { id: 'tusker-bicker', who: 'tusker', scene: 'avenue', clip: 4, en: 'Hmph. Was shiny. ...Still hungry.' },
  { id: 'george-bicker-2', who: 'george', scene: 'avenue', clip: 4, en: 'A whole crown, Tusker! A whole crown, you great gilded pig—' },
  { id: 'tusker-bicker-2', who: 'tusker', scene: 'avenue', clip: 4, en: 'Hmph. Was shiny. ...Still hungry.' },
  ...['k-laugh-2', 'k-laugh-3'].map(id => ({ id, who: 'emperor', scene: 'hall', clip: 4, en: 'Ha! Ha-ha-ha-ha! Ha-ha...', words: false })),
  { id: 'tusker-gulp', who: 'tusker', scene: 'hall', clip: 4, en: 'Glk.', words: false },
  ...['k-laugh-4', 'k-laugh-5'].map(id => ({ id, who: 'emperor', scene: 'hall', clip: 4, en: 'Ha! Ha-ha-ha-ha-ha!', words: false })),
];

/** The earlier recordings the clips reuse as they are (their ids, their voice). Never re-voiced under the same id. */
export const REUSED = {
  'n-open': 'narrator', 'n-five': 'narrator', 'n-five-qin': 'narrator',
  'n-five-chu': 'narrator', 'n-five-qi': 'narrator', 'n-five-yan': 'narrator', 'n-five-jin': 'narrator', // clip 2
};

/**
 * The auditions (clips/voiceAudition.mjs): per character, the line and the candidates [label, model, voice, extra],
 * scored by a listening model. `current`: an earlier recording of the same line, heard beside them.
 */
export const AUDITION = {
  // clip 6 (B-19): Young Aurelian, a voice other than `emperor` (Gemini Puck), the narrator (Charon), Bram (Iapetus), Ignis (Alnilam), George, Tusker, Pell
  clip06: {
    young: { text: "Mm. Put them on Thursday's schedule.", act: ACT['k-tomorrow-2'], who: 'young-emperor', scene: 'garden', current: 'k-tomorrow',
      cands: [
        ['Gemini 3.8 Flash TTS · Fenrir', 'google/gemini-3.8-flash-tts', 'Fenrir'],
        ['Gemini 3.8 Flash TTS · Algieba', 'google/gemini-3.8-flash-tts', 'Algieba'],
        ['Gemini 3.8 Flash TTS · Achird', 'google/gemini-3.8-flash-tts', 'Achird'],
        ['ElevenLabs v4 · eric', 'elevenlabs/eleven-v4', 'eric', { tag: 'lazy, airy, dismissive' }],
        ['Seed-TTS 3.0 · ryan', 'bytedance-seed/seed-tts-3-0', 'multi_male_ryan_v3_uranus_bigtts', { direct: 'instructions' }],
      ] },
  },
  clip01: {
    narrator: { text: 'Around it stood five great realms.', act: 'Grand, a turn of the page: the start of a chronicle told over a whole world.', current: 'n-five',
      cands: [
        ['ElevenLabs v4 · george', 'elevenlabs/eleven-v4', 'george', { tag: 'grand, slow, a storyteller' }],
        ['MiniMax 2.8 HD · CaptivatingStoryteller', 'minimax/speech-2.8-hd', 'English_CaptivatingStoryteller'],
        ['MAI-Voice 2.1 · en-GB-Harry', 'microsoft/mai-voice-2.1', 'en-GB-Harry:MAI-Voice-2.1'],
        ['Seed-TTS 3.0 · benukaudiobook', 'bytedance-seed/seed-tts-3-0', 'multi_male_benukaudiobook_v3_uranus_bigtts', { direct: 'instructions' }],
      ] },
    ignis: { text: 'Hah!', act: ACT['ignis-bark'], who: 'ignis',
      cands: [
        ['Gemini 3.8 Flash TTS · Alnilam', 'google/gemini-3.8-flash-tts', 'Alnilam'],
        ['Gemini 2.5 Pro TTS · Alnilam', 'google/gemini-2.5-pro-tts', 'Alnilam'],
        ['ElevenLabs v4 · bill', 'elevenlabs/eleven-v4', 'bill', { tag: 'barks a sharp command' }],
        ['Seed-TTS 3.0 · hades', 'bytedance-seed/seed-tts-3-0', 'multi_male_hades_v3_uranus_bigtts', { direct: 'instructions' }],
      ] },
    legion: { text: 'Hut!', act: ACT['legion-grunt-1'], who: 'legion1', crowd: true,
      cands: [
        ['Gemini 3.8 Flash TTS · six voices layered', 'google/gemini-3.8-flash-tts', ['Umbriel', 'Sadaltager', 'Sadachbia', 'Orus', 'Iapetus', 'Algenib']],
        ['ElevenLabs v4 · six voices layered', 'elevenlabs/eleven-v4', ['adam', 'bill', 'brian', 'callum', 'daniel', 'eric'], { tag: 'grunts with effort' }],
        ['Seed-TTS 3.0 · six voices layered', 'bytedance-seed/seed-tts-3-0', ['marcus', 'bruce', 'russell', 'ronald', 'glen', 'david'].map(n => `multi_male_${n}_v3_uranus_bigtts`), { direct: 'instructions' }],
        ['Seed Audio 1.5 · a crowd in one prompt', 'bytedance-seed/seed-audio-1-5', 'Marcus', { prompt: 'A hundred soldiers on a parade ground give one short, sharp grunt in unison as they snap their crossbows up: one clipped "Hut!" from many male voices together, steady in pitch. No music, no other sound.' }],
      ] },
  },
  // clip 2, I.7: the lords' sounds without words (each lord's own Gemini voice beside Seed-TTS 3.0 and ElevenLabs v4)
  clip02: {
    george: { text: 'Hmph!', act: ACT['george-huff'], who: 'george', scene: 'jin',
      cands: [
        ['Gemini 3.8 Flash TTS · Schedar', 'google/gemini-3.8-flash-tts', 'Schedar'],
        ['Seed-TTS 3.0 · godfather', 'bytedance-seed/seed-tts-3-0', 'multi_male_godfather_v3_uranus_bigtts', { direct: 'instructions' }],
        ['ElevenLabs v4 · bill', 'elevenlabs/eleven-v4', 'bill', { tag: 'huffs indignantly' }],
      ] },
    tusker: { text: 'Hrrnk!', act: ACT['tusker-snort'], who: 'tusker', scene: 'jin',
      cands: [
        ['Gemini 3.8 Flash TTS · Zubenelgenubi', 'google/gemini-3.8-flash-tts', 'Zubenelgenubi'],
        ['Seed-TTS 3.0 · zhubajie', 'bytedance-seed/seed-tts-3-0', 'multi_male_zhubajie_v3_uranus_bigtts', { direct: 'instructions' }],
        ['Seed-TTS 3.0 · hades', 'bytedance-seed/seed-tts-3-0', 'multi_male_hades_v3_uranus_bigtts', { direct: 'instructions' }],
        ['ElevenLabs v4 · adam', 'elevenlabs/eleven-v4', 'adam', { tag: 'snorts like a pig' }],
      ] },
    // his own voice again on other spellings of the snort (the first pass: Zubenelgenubi "weak, dry, breathy", 4 of 10;
    // Seed-TTS spelled the letters out)
    tuskerB: { text: 'Hnnff!', act: ACT['tusker-snort'], who: 'tusker', scene: 'jin',
      cands: [
        ['Gemini 3.8 Flash TTS · Zubenelgenubi', 'google/gemini-3.8-flash-tts', 'Zubenelgenubi'],
        ['Gemini 2.5 Pro TTS · Zubenelgenubi', 'google/gemini-2.5-pro-tts', 'Zubenelgenubi'],
      ] },
    tuskerC: { text: 'Snrrk!', act: ACT['tusker-snort'], who: 'tusker', scene: 'jin',
      cands: [
        ['Gemini 3.8 Flash TTS · Zubenelgenubi', 'google/gemini-3.8-flash-tts', 'Zubenelgenubi'],
        ['Gemini 2.5 Pro TTS · Zubenelgenubi', 'google/gemini-2.5-pro-tts', 'Zubenelgenubi'],
      ] },
  },
  // clip 3, I.9 and I.10: the court's sounds without words (new speakers: the plan's Gemini voices beside Seed-TTS 3.0
  // and ElevenLabs v4)
  clip03: {
    giggle: { text: 'Hee-hee!', act: ACT['court-giggle'], who: 'giggler', scene: 'hall',
      cands: [
        ['Gemini 3.8 Flash TTS · Leda', 'google/gemini-3.8-flash-tts', 'Leda'],
        ['Seed-TTS 3.0 · lisaamused', 'bytedance-seed/seed-tts-3-0', 'multi_female_lisaamused_v3_uranus_bigtts', { direct: 'instructions' }],
        ['Seed-TTS 3.0 · emosarah', 'bytedance-seed/seed-tts-3-0', 'multi_female_emosarah_v3_uranus_bigtts', { direct: 'instructions' }],
        ['ElevenLabs v4 · lily', 'elevenlabs/eleven-v4', 'lily', { tag: 'giggles nervously, then stops short' }],
      ] },
    gasp: { text: 'Hhh!', act: ACT['court-gasp-1'], who: 'court1', scene: 'hall', crowd: true,
      cands: [
        ['Gemini 3.8 Flash TTS · three voices layered', 'google/gemini-3.8-flash-tts', ['Aoede', 'Umbriel', 'Despina']],
        ['Seed-TTS 3.0 · three voices layered', 'bytedance-seed/seed-tts-3-0', ['multi_female_sarah_v3_uranus_bigtts', 'multi_male_ryan_v3_uranus_bigtts', 'multi_female_kate_v3_uranus_bigtts'], { direct: 'instructions' }],
        ['ElevenLabs v4 · three voices layered', 'elevenlabs/eleven-v4', ['jessica', 'brian', 'alice'], { tag: 'gasps sharply in fear' }],
      ] },
  },
  // clip 4, I.14: the hall's cheer (new speakers: six of the court and the Praetorians, men and women, layered)
  clip04: {
    cheer: { text: 'Hail! Hail the Emperor!', act: ACT['hall-cheer-1'], who: 'cheer1', scene: 'hall', crowd: true,
      cands: [
        ['Gemini 3.8 Flash TTS · six voices layered', 'google/gemini-3.8-flash-tts', ['Orus', 'Iapetus', 'Algenib', 'Sadaltager', 'Kore', 'Autonoe']],
        ['Seed-TTS 3.0 · six voices layered', 'bytedance-seed/seed-tts-3-0', [...['marcus', 'bruce', 'glen', 'david'].map(n => `multi_male_${n}_v3_uranus_bigtts`), ...['sarah', 'kate'].map(n => `multi_female_${n}_v3_uranus_bigtts`)], { direct: 'instructions' }],
        ['ElevenLabs v4 · six voices layered', 'elevenlabs/eleven-v4', ['adam', 'bill', 'brian', 'daniel', 'jessica', 'alice'], { tag: 'cheers loudly with the crowd' }],
        ['Seed Audio 1.5 · a crowd in one prompt', 'bytedance-seed/seed-audio-1-5', 'Marcus', { prompt: 'Inside a vast marble palace hall, a hundred courtiers and soldiers, men and women, give one great cheer all together: "Hail! Hail the Emperor!", a full, proud roar of many voices, steady in pitch, about three and a half seconds, then the echo dies.' }],
      ] },
  },
  // clip 15, round 03 (VII.6, B-39): the Praetorian sergeant, auditioned anew (not Bram's Iapetus, Pell's Algenib, Aaron's Orus, Florin's Fenrir, Ignis's Alnilam)
  clip15: {
    // round 04 (B-43): the siege sergeant, auditioned anew; none of round 03's or the speed run's voices
    'siege-sergeant': { text: 'To the walls!', act: ACT['c15r4-walls'], who: 'siege-sergeant', scene: 'siege',
      cands: [
        ['Gemini 3.8 Flash TTS · Charon', 'google/gemini-3.8-flash-tts', 'Charon'],
        ['Gemini 3.8 Flash TTS · Enceladus', 'google/gemini-3.8-flash-tts', 'Enceladus'],
        ['Gemini 3.8 Flash TTS · Schedar', 'google/gemini-3.8-flash-tts', 'Schedar'],
        ['ElevenLabs v4 · daniel', 'elevenlabs/eleven-v4', 'daniel', { tag: 'bellows an order over a battle' }],
      ] },
  },
};
