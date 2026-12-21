// The Age of Broken Blocks, episode 1 (Ashes of the Oath): the clips' soundtrack, shared (ANNOTATED_COMMON.md §10,
// "Sound"). A clip writes its sound as data (`SOUND` in clipNN.js: one cue per row, with its kind, its time, its recipe
// and its level) and its `soundtrack(opts)` calls `mixClip`, which mixes, in one OfflineAudioContext of exactly the
// clip's length:
//   - the voices: the clip's story lines (the narrator, a character) from public/cinema-broken-g4/audio/, dry;
//   - the story sounds (a bark, a crowd's grunt, a clack): recordings and epicSound.js foley, with a little outdoor room;
//   - the ambience and the music: epicSound.js's acoustic layers (noise, struck partials, plucked and bowed strings),
//     and recordings made by a sound model (`SFX_TAKES`, public/cinema-broken-g4/sfx/), ducked under every line.
// Nothing is the game's own sound (film/README.md general guideline 1), and nothing slides in pitch, booms or rings low
// (check-film-sound.mjs: epicSound records every such sound it is asked for, in `report.sweeps`).
//
// The joining rule (the user, 2026-12-03: the clips joined end to end are the movie): the mix is exactly
// frames / fps seconds long, to the sample; no cue is cut by the clip's start or end (a tail dies inside the clip); no
// sound of the next clip is heard in this one; the ambience is at full level at both ends (the cut changes it), with
// only a 6 ms edge so the seam has no click. Only the movie's first clip opens with the picture's fade from black
// (`open`: the ambience and the music come up with it). The story sounds have a courtyard's room and no hall, so their
// tails die inside 1.1 s; the music's last note ends 2 s or more before the clip's end, so its hall dies inside too.
//
// `opts.only`: the stems to keep ('voice', 'story', 'amb', 'music'), for the measurements (clips/soundExport.mjs).
import { createEpicSound } from '../../../epicSound.js';

export const SR = 48000;
/** Each stem's lift before its level: epicSound's ambience and orchestra come out quiet (a bed at 0 dB is about -50
 *  dBFS RMS), so their stems are lifted, and a clip's levels read as a mix: voice 0, ambience about -13 (clip 1, measured). */
export const REF = { voice: 1, story: 1, amb: 10 ** (16 / 20), music: 10 ** (24 / 20) };
const BASE = () => (import.meta.env?.BASE_URL ?? '/');
export const AUDIO_DIR = 'cinema-broken-g4/audio/', SFX_DIR = 'cinema-broken-g4/sfx/';
const dB = d => 10 ** (d / 20);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

/** Sounds a sound model makes better than synthesis (birds, a swamp): made once by clips/sfxTakes.mjs into SFX_DIR. */
export const SFX_TAKES = {
  // (2026-12-03: longer prompts that began "Sound effect only, no voice, no music:" failed every time with the
  // provider's 500; a plain description of the place works. With a voice named, the harbour's was read aloud as
  // speech: it is asked with none)
  'sfx-swallows': { model: 'bytedance-seed/seed-audio-1-5', voice: 'Marcus', prompt: 'Swallows twittering high above a city on a summer morning, light wind.' },
  'sfx-harbour': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Waves washing against a stone harbour wall and seagulls crying overhead on a sunny morning.' },
  'sfx-swamp': { model: 'bytedance-seed/seed-audio-1-5', voice: 'Marcus', prompt: 'Frogs croaking in a misty mangrove swamp, water dripping from roots into still water.' },
  // clip 2 (2026-12-03): Chu's swamp for its three shots (7.6 s; sfx-swamp is 6 s), the scouts' wolf's howl, Yan's gate
  'sfx-swamp-long': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'A long, steady recording of a misty mangrove swamp: frogs croaking near and far, insects, water dripping from roots into still black water.' },
  'sfx-wolf-howl': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'One big wolf howls once on a snowy mountainside, close by: a single short howl, then only the cold wind.' },
  'sfx-gate-open': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'A heavy wooden gate bound with iron is pushed open outdoors: its two leaves swing out on old iron hinges with one short creak of wood and iron.' },
  // (sfx-wolf-howl came out a man imitating a wolf (the listener: 3 of 10); asked again as an animal)
  'sfx-wolf-howl-2': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'A grey wolf in the wild throws back its head and howls once: one long, clear animal howl echoing over a snowy valley.' },
  // (sfx-wolf-howl-2 also a man's imitation (3 of 10): the howl inside a scene's sound, and the older model)
  'sfx-wolf-howl-3': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Nature documentary field recording, winter mountains at dusk: cold wind over snow, and a wolf close to the microphone howls once.' },
  'sfx-wolf-howl-4': { model: 'bytedance-seed/seed-audio-1-0', prompt: 'Nature documentary field recording, winter mountains at dusk: cold wind over snow, and a wolf close to the microphone howls once.' },
  // clip 2, round 01 fix (2026-12-03, the critic's A-01, A-04, A-05, A-06): a pig's snort to lay under Tusker's own voice,
  // Qi's ships' rigging, a real marsh for Chu, and one boat's oar strokes to slice onto the boats' catches
  'sfx-pig-snort': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Farmyard field recording: a big boar close to the microphone snorts once, short and wet, through its snout.' },
  'sfx-rigging': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Harbour field recording: wooden sailing ships moored at a stone quay, their masts and rigging creaking slowly as they rock, ropes straining, water lapping.' },
  'sfx-marsh-dawn': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Nature documentary field recording, a still marsh at dawn: frogs croaking near and far, water dripping into still black water.' },
  'sfx-rowing': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Field recording on a still lake: a wooden rowing boat passes close to the microphone, oars dipping into the water and pulling in slow even strokes, water dripping off the blades, the oarlocks knocking.' },
  // (the listener heard the synthesised anvil as sneakers squeaking and the bellows as footsteps: recorded ones, sliced
  // onto the strokes; and one more try at a howl that is short from its onset)
  'sfx-anvil': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Blacksmith workshop field recording: a smith strikes red-hot iron on an anvil with a hammer, slow single ringing blows.' },
  'sfx-bellows': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Old blacksmith forge field recording: a large leather bellows is pumped slowly, air rushing into the coals, the fire roaring up with each push.' },
  'sfx-wolf-howl-5': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Nature documentary field recording, a frozen forest at dusk: a wolf close to the microphone lifts its head and gives one short howl.' },
  // (sfx-marsh-dawn has its frogs close for 4.5 s and then little: a second bed for the drips and the far frogs)
  'sfx-marsh-drips': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Nature documentary field recording, a still swamp in thick mist: water dripping slowly from tree roots into still black water, many frogs croaking far away across the marsh.' },
  // (the lead on Chu's final picture: "a low murmur of a host" under the marsh, and a soft rustle of many men as the
  //  deck's ranks raise their bows)
  'sfx-host-murmur': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Field recording at dawn on a misty lake shore: a large army waits in silence in boats and on wooden decks, a low indistinct murmur of many men far off, leather and wood creaking, water lapping against hulls, no words.' },
  'sfx-bows-raised': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Field recording: a rank of many archers on a wooden deck raise their longbows together, a soft rustle of cloth and leather, wooden bows knocking lightly, a few creaks, then stillness.' },
  // (sfx-host-murmur came out as close foley and a whisper, scored 1: a plainer crowd prompt)
  'sfx-host-murmur-2': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Outdoor crowd ambience recorded from across a lake: hundreds of people far away murmuring softly, a low indistinct rumble of many voices, no words can be made out, water lapping near the microphone.' },
  // clip 3 (2026-12-03, Oath Day): every story sound a recording first (clip 2's lesson: its synthesised frog, anvil and
  // bellows were heard as a console beep, sneakers and footsteps). The herald's staff, the ember pinched out, the
  // court's silks, the chest of gold dropped; and the avenue's and the hall's beds
  'sfx-staff-marble': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Inside a great marble palace hall: a herald strikes the foot of his heavy wooden staff on the polished marble floor three times, slowly, with a pause between: each one sharp clear knock that rings briefly through the hall.' },
  'sfx-ember-hiss': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Close-up foley: moistened fingertips pinch out a small glowing ember on a wooden stock, one tiny short hiss and a faint sizzle, then quiet.' },
  'sfx-silk-rustle': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'In a quiet palace hall, a row of courtiers in long silk robes step back quickly all at once: a sudden rustle of silk and fine cloth and a shuffle of soft shoes on marble, then stillness.' },
  'sfx-chest-coins': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'A heavy wooden chest full of gold coins is dropped from a short height onto a marble floor: one dull wooden thud, and the coins inside clink and jingle as they settle.' },
  'sfx-court-murmur': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Indoor crowd ambience in a vast stone palace hall: a court of a hundred people waiting for a ceremony, murmuring softly, a low indistinct rumble of many voices with a light echo, no words can be made out.' },
  'sfx-procession': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Outdoors on a long marble avenue: a slow ceremonial procession of many people walking together, unhurried footsteps of leather soles on stone, a light wind.' },
  'sfx-banners': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Outdoors on a windy morning: large heavy cloth banners on tall poles flapping and snapping in the wind.' },
  // (sfx-procession came out one man walking, scored 4: a crowd asked for in so many words)
  // (clip 3, after the listener's first pass on the mix: the silks and the staff are low and dull takes (60-1000 Hz)
  // that the voice and the murmur hide; brighter ones)
  'sfx-silk-swish': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Close-up foley, studio quiet: a row of people in long silk gowns step back quickly all at once: one crisp, bright swish and rustle of silk and taffeta fabric, airy and clearly audible, about half a second, then silence. No footsteps, no voices.' },
  'sfx-staff-crack': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Close-up foley in a large stone hall: the iron-shod foot of a heavy wooden staff is struck hard once on a polished marble floor: one sharp, bright, hard crack with a short ringing echo, then silence. Then a second identical strike, and a third.' },
  // (clip 3, the listener's second pass: the ember's hiss was heard as "a sniff", the chest's coins cut at 1.3 s as
  // "glass breaking")
  'sfx-ember-pinch': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Close-up foley, studio quiet: wet fingertips pinch out a burning candle wick: one clear, bright sizzling hiss, "tsss", about half a second, then silence.' },
  'sfx-chest-drop': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Close-up foley in a stone hall: a small heavy wooden chest packed with gold coins is set down hard on a marble floor: one solid wooden clunk, and the coins inside give a short metallic jingle and settle, all within one second, then silence.' },
  // (clip 3, round 01 fix: the critic's A-01 and A-02: the ember a sizzle of a third of a second, not a burst; the
  // chest's coins a jingle of their own over the clunk)
  'sfx-ember-sizzle': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Close-up foley, studio quiet, dry: a glowing ember on a wooden stock is pinched out between two wet fingertips: a soft, dry sizzle that starts gently, crackles faintly and fades away over about a third of a second, then silence. No click, no tap, no voice.' },
  // (the sizzle again: `sfx-ember-sizzle` was a snort, and `sfx-ember-pinch` slowed still rose and died like a clap: two
  // of the commonest sizzles, a match dipped in water and a drop on hot iron)
  'sfx-ember-quench': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Close-up foley, studio quiet: the glowing tip of a burning match is dipped into a drop of water and goes out: a soft, steady sizzle, "tsssss", that holds for about a third of a second and fades away, then silence. No strike, no click, no voice.' },
  'sfx-ember-drip': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Close-up foley, studio quiet: one drop of water falls on a small red-hot piece of iron and sizzles: a short, steady, bright sizzle with a faint crackle, about a third of a second, fading out, then silence. No clang, no voice.' },
  'sfx-coins-jingle': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Close-up foley, studio quiet: gold coins inside a wooden chest shift and settle after the chest is set down: a short, bright metallic jingle and clink of many coins, about half a second, then silence. No thud, no voice.' },
  'sfx-procession-2': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Field recording of a parade: a group of twenty people walking together slowly in step along a stone-paved street, many overlapping footsteps of hard leather boots on stone, cloth rustling, light wind, no talking.' },
  // clip 4 (I.12-I.14): the drip off Aaron's tray, Tusker's gulp, the Praetorians' swords on their shields (two strikes),
  // and the crown's crumb on the marble (the coins' draft read as coins)
  'sfx-water-drip': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Close-up foley, studio quiet: one single small drop of water falls onto a polished marble floor: one clear, small "plip", no splash, no echo, then silence.' },
  'sfx-gulp': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Close-up foley, studio quiet: a huge animal swallows a big mouthful in one go: one loud, wet, throaty gulp, about a third of a second, then silence. No voice, no burp, no chewing.' },
  'sfx-swords-shields': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'In a large stone hall: a hundred soldiers strike their swords on their wooden shields all at once, exactly together: one single loud crash of steel on wood, crisp and sharp, with a short echo. Then, half a second later, a second identical crash. Then silence.' },
  'sfx-gold-crumb': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Close-up foley, studio quiet: one small nugget of gold is dropped onto a polished stone floor: one tiny bright metallic tink and two smaller bounces, "tink-tik-tik", under half a second, then silence. No coins, no voice.' },
  // (clip 4: sfx-gulp came out a voiced cartoon gulp (4 of 10), sfx-swords-shields two slashes with anime shouts (1 of
  // 10): no person in the prompt. The hall's cheer: the clip 4 audition chose Seed Audio's crowd in one prompt (its
  // prompt, two takes layered at mix time))
  'sfx-gulp-2': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Close-up foley, studio quiet: a big pig swallows a large mouthful of food: one wet, deep swallowing sound from the throat, about a third of a second, then silence. No speech, no cartoon effect.' },
  'sfx-swords-shields-2': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Field recording in an empty stone courtyard: many steel swords are struck flat against round wooden shields at exactly the same moment: one loud, crisp wooden knock with a bright metallic ring. Half a second later, one more identical knock. Then silence. No voices, no shouting, no music.' },
  'sfx-shield-strike': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Close-up foley, studio quiet: a steel sword blade is struck once hard against a wooden shield: one crisp clack of steel on wood with a short metallic ring, then silence. No voice, no swoosh.' },
  'sfx-hall-cheer': { model: 'bytedance-seed/seed-audio-1-5', voice: 'Marcus', prompt: 'Inside a vast marble palace hall, a hundred courtiers and soldiers, men and women, give one great cheer all together: "Hail! Hail the Emperor!", a full, proud roar of many voices, steady in pitch, about three and a half seconds, then the echo dies.' },
  'sfx-hall-cheer-2': { model: 'bytedance-seed/seed-audio-1-5', voice: 'Marcus', prompt: 'Inside a vast marble palace hall, a great crowd of men and women cheer their emperor all together: "Hail! Hail the Emperor!", a full, proud roar of many voices, steady in pitch, about three and a half seconds, then the echo dies.' },
  // (clip 4, the listener on the mix: the drip twice not named as water, the gulp heard as a hum "Mm" and, alone, as a
  // chirp: a drop into the puddle the court looks at, and a plainer swallow)
  'sfx-water-drip-2': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Close-up foley, studio quiet: one single drop of water falls into a small shallow puddle on a stone floor: one clear, bright, liquid "plink", then silence. No splash, no echo.' },
  'sfx-gulp-3': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Close-up foley, studio quiet: someone gulps down a big mouthful in one swallow: one loud, wet "gulp" in the throat, then silence. No voice, no music.' },
  // (clip 4, round 01 fix, A-01: the critic heard the gulp as "a tennis racket", the crumb as one click with no bounce)
  'sfx-gulp-4': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Close-up foley, studio quiet, a cartoon comedy: a big character swallows something whole in one loud gulp: a wet click in the throat, then a deep "glunk" that falls in pitch, about a third of a second, then silence.' },
  'sfx-gulp-5': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Close-up microphone on a throat: one single loud, wet swallow of a big mouthful of water, "gulp", the throat clicking and the liquid going down, then silence. No breath, no voice.' },
  'sfx-gulp-6': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Close-up foley, studio quiet: a large pig gulps down a big lump of food whole: one wet, throaty, comic swallow, "glk", falling in pitch, under half a second, then silence.' },
  'sfx-gold-tink': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Close-up foley, studio quiet: one small piece of gold drops onto a marble floor: one bright, ringing metallic "tink" with a short clear ring, then it bounces twice with two smaller, quicker tinks, all within half a second, then silence.' },
  // clip 5 (II.1-II.4, Old Pell alone on the summit, 2026-12-04): the cloth on the beacon's glass, his breath on it, the
  // small ashamed breath out, a hawk far off, the wind over the rock; two or three prompts for each, the listener's note
  // and the mix choose
  'sfx-cloth-squeaks': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Close-up foley, studio quiet: someone polishes a large pane of clean glass with a dry cloth in four slow strokes, a pause between each: each stroke is one short, high, rubbery squeak of cloth on glass. No voice, no music.' },
  'sfx-cloth-squeak-1': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Close-up foley, studio quiet: a dry cloth is wiped once across a clean sheet of glass: one short, bright, rubbery squeak, about half a second, then silence. No voice, no music.' },
  'sfx-cloth-rub-fog': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Close-up foley, studio quiet: a cloth rubs a fogged window pane in two slow circles: a soft, damp, squeaking rub on glass, then silence. No voice, no music.' },
  'sfx-breath-glass': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Close-up microphone, studio quiet: a man breathes out slowly through his open mouth onto a pane of glass to fog it: one long, soft, warm, airy exhale, "haaaa", about half a second to a second, then silence. No words, no hum.' },
  'sfx-breath-glass-2': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Close-up foley, studio quiet: someone fogs a window by blowing a long, warm, breathy "hhhaaaah" on it, a soft airy whoosh of breath on cold glass, then silence. No speech.' },
  'sfx-breath-shame': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Close-up microphone, studio quiet: an old man lets out one short, soft breath through his nose and mouth, a small embarrassed exhale, "hhh", under a second, then silence. No words, no hum.' },
  'sfx-breath-shame-2': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Close-up foley, studio quiet: one quiet, small, tired sigh of air, a short breath out, then silence. No words.' },
  'sfx-hawk': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Nature documentary field recording, a high mountain at sunset: a hawk cries once, far away across the valley, one thin, shrill, long cry, "keeeeer", then only the wind.' },
  'sfx-hawk-2': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Field recording from a high peak: a red-tailed hawk gives one far-off screaming cry as it glides over the valley far below, wind blowing across the microphone.' },
  // (clip 5, the listener on the mix: sfx-cloth-squeaks' strokes were heard as "a breath", "a baby crying", "a laser"; sfx-cloth-rub-fog
  // as "a lighter": a cloth's drag on glass, asked for as the drag, and a window cleaner's squeak)
  'sfx-glass-wipe': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Close-up foley, studio quiet: a hand wipes a dry cloth across a large clean window pane, the cloth dragging over the glass with a long, rubbing, squeaking "screeeek", then silence. No voice.' },
  'sfx-glass-wipe-2': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Close-up foley, studio quiet: a cleaner wipes a window with a squeegee and a cloth in four slow strokes, each stroke a rubbing squeak of rubber and cloth on wet glass, a pause between. No voice.' },
  'sfx-glass-polish': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Close-up foley, studio quiet: someone polishes a glass lens with a soft cloth in slow circles: the soft cloth rubbing on the glass, a faint high squeak and a gentle swish with each circle. No voice, no music.' },
  'sfx-glass-finger': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Close-up foley, studio quiet: a thumb rubs along a clean glass window, "squeak, squeak, squeak", three short squeaks of skin on glass, then silence. No voice.' },
  // clip 5, II.2: the ladder (four rungs) under Pell's boots; a series to slice and a single creak
  'sfx-ladder-creaks': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Close-up foley, studio quiet: an old man climbs a wooden ladder one rung at a time, slowly, four steps with a pause between: each step is one short creak of old dry wood under his weight, "kreeak". No voice, no music.' },
  'sfx-ladder-creak': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Close-up foley, studio quiet: a heavy man steps onto a rung of an old wooden ladder: one slow, dry, wooden creak of the rung and the rails taking his weight, then silence. No voice.' },
  'sfx-ladder-creak-2': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Foley: a wooden ladder leaning on a stone tower creaks and groans as someone climbs it, a rung creaking and knocking softly against the rails with each step, four steps, slowly.' },
  // clip 6 (III.1-III.2, the feast in the East Garden): Bram's armour as he runs, his knee on the stone, the fountain, birds in the
  // cherry trees, the court's whisper (a recording each, two tries where a take is short or odd)
  'sfx-armor-run': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Close-up foley, studio quiet: a soldier in chain mail and iron plates runs across a stone courtyard: the jingle and clank of metal armour with every footfall, six fast steps, then he stops with one last clank.' },
  'sfx-armor-run-2': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Foley: the continuous metallic jingling and rattling of a knight in chain mail and armour plates as he sprints, boots slapping on flagstones, then silence.' },
  'sfx-knee-stone': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Close-up foley, studio quiet: a heavy armoured man drops to one knee on a stone floor: one dull, solid thud of the metal knee guard on stone and a short clank of armour, then silence.' },
  'sfx-knee-stone-2': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Foley in a stone courtyard: a soldier in plate armour kneels down hard on one knee on paving stones: a single heavy metallic knock and a rattle of his armour settling.' },
  'sfx-fountain': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Field recording in a quiet palace garden: a stone fountain, water splashing and trickling steadily into its basin, a soft constant plashing, nothing else.' },
  'sfx-cherry-birds': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Field recording in a garden on a sunny afternoon: small songbirds twittering and singing in the cherry trees, a light breeze in the leaves.' },
  'sfx-court-whisper': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Outdoor crowd ambience: many courtiers whisper and murmur to each other in hushed, shocked voices in a garden, a low rustling hum of whispers, no word can be made out.' },
  'sfx-court-whisper-2': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Field recording: a crowd of fifty people at a garden party suddenly goes quiet and begins to whisper anxiously to one another, soft sibilant whispering, hushed, no clear words.' },
  // clip 5 fix round (A-01): the hawk was heard as a rusty hinge, the cloth squeaks as a latch or a squeaky toy, the rubs as paper; new takes, to be named by the listener alone
  'sfx-hawk-7': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Wildlife field recording: a red-tailed hawk soars high above a canyon and gives one single screaming cry that starts high and falls away, "kee-eeee-arrr", about two seconds, then only a faint wind. Only the bird.' },
  'sfx-hawk-8': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'The cry of a red-tailed hawk as heard in Western films: one long, hoarse, piercing scream, "keeeeeeer", falling in pitch, outdoors under a wide sky, no other sound.' },
  'sfx-hawk-9': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'A golden eagle high over a mountain gives one thin, wild, descending screech, "kyeeeeow", two seconds, a bird of prey in the open air, faint wind, no people.' },
  'sfx-glass-squeak-3': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Close-up foley, studio quiet: a damp finger drawn once across a clean window pane, a single high clear squeal of glass, then silence. No voice.' },
  'sfx-glass-squeak-4': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Close-up foley: someone wipes a mirror with a dry cloth, the cloth squeaking on the clean glass, "squeek, squeek, squeek", three slow strokes with a pause between, no other sound.' },
  'sfx-glass-squeak-5': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Close-up foley: a rubber wiper blade drags once across dry glass, a long squeaking, juddering glide on glass, then silence. No voice, no music.' },
  'sfx-glass-rub-3': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Close-up foley, very quiet room: a soft cotton cloth polishes a glass lens in slow circles, a soft hush of cloth on glass with a faint squeak now and then. No voice.' },
  'sfx-glass-rub-4': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Close-up foley: someone breathes on a glass lens to fog it and rubs it with a cloth, a damp squeaky rub of cloth on fogged glass, three slow rubs. No voice.' },
  // (A-01 round 1: the listener alone named hawk-7 "a human scream", hawk-9 "a small primate", every cloth take a toy, a cork, a hiss; round 2 asks for sounds with one plain name each)
  'sfx-hawk-10': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Wilderness ambience in a deep rocky canyon: a hawk circling high above cries out twice, "kee-arr, kee-arr", each cry echoing off the canyon walls, a light wind, a stream far below. Birds only, no people.' },
  'sfx-hawk-11': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Sound library, birds of prey: a red-tailed hawk calling while it soars, the classic raspy hawk scream, outdoors in open country with distant crickets and wind. A bird, not a person.' },
  'sfx-squeegee': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'A window cleaner draws a rubber squeegee down a big wet glass window: a long smooth squeaking glide of rubber on wet glass, then he flicks the blade. Quiet street, nothing else.' },
  'sfx-mirror-wipe': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'A hand wipes the steam off a bathroom mirror: a damp squeaking swipe of a palm across the fogged glass, then a second swipe. Quiet room, nothing else.' },
  'sfx-window-cloth': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Someone cleans a dusty window with a dry cloth, rubbing it back and forth, a dry cloth rubbing over glass with a light squeak, quiet room, nothing else.' },
  'sfx-wineglass-polish': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'A waiter polishes a wine glass with a linen cloth, turning it in his hand: the soft squeaking of cloth on glass, quiet restaurant, nothing else.' },
  // clip 6 part 2 (III.0, the transition: the empire's prosperity, the Old Emperor's funeral; the lighter garden gate)
  'sfx-funeral-bell': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'A single large bronze church bell tolls once, slowly: one deep, low BONG with a long, ringing, humming decay of about five seconds, in a stone city, then silence. A funeral bell. No other sounds.' },
  'sfx-funeral-bell-2': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Close recording of a deep temple bell struck once with a wooden mallet: a low resonant boom with a long shimmering tail that fades slowly, solemn, nothing else.' },
  'sfx-avenue-bustle': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Ambience of a busy, cheerful medieval market avenue on a sunny day: a crowd chattering and laughing, footsteps on stone, wooden cart wheels rolling, a hawker calling, a happy bustle.' },
  'sfx-avenue-bustle-2': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Outdoor city street ambience, prosperous and lively: many people walking and talking, cart wheels on cobblestones, distant laughter, a horse and its hooves, a few birds.' },
  'sfx-hall-hush': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Indoor ambience in a vast stone hall at a funeral: a crowd of mourners standing in hushed silence, low murmurs, the odd sniffle and a soft sob, cloth rustling, footsteps echoing far off.' },
  'sfx-hall-hush-2': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'A quiet reverberant stone hall, a hundred people in mourning stand still: faint shuffling, a muffled sob, a soft cough, a long echoing room tone, nobody speaks clearly.' },
  'sfx-garden-gate': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Foley: a light wrought-iron garden gate swings open on its hinges with a gentle metallic creak and a small latch click, then stops. A quiet garden, birdsong far away.' },
  // (the avenue: -bustle heard as a modern amusement park (2), -bustle-2 as horse hooves only (4))
  'sfx-avenue-bustle-3': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'A lively old market square in a fantasy kingdom, warm afternoon: stallholders calling out their wares, a crowd of shoppers murmuring and bargaining, a few cheerful laughs, wooden cartwheels creaking on cobblestones, nothing modern.' },
  'sfx-avenue-bustle-4': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Background crowd walla of a prosperous town street seen from a balcony: dozens of people talking cheerfully at once, indistinct, steady and warm, with footsteps and the creak of carts, no single voice stands out.' },
  'sfx-avenue-bustle-5': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Outdoor festival crowd ambience, medieval: a cheerful crowd chatting and laughing in a broad stone avenue, footsteps, children playing, a distant lute, a happy busy morning.' },
  // clip 6 (III.0, B-20): the court bows to Young Aurelian on the throne
  'sfx-robes-bow': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Foley in a stone hall: a crowd of courtiers in heavy silk and velvet robes all bow together, a long soft swell of cloth rustling and swishing, one sleeve rustle after another, then stillness. No voices, no music.' },
  'sfx-robes-bow-2': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Close foley: many people in long woollen and silk robes bend at the waist and bow, a soft layered rustle and swish of fabric, a few shoe scuffs on stone, then quiet. Nothing else.' },
  // (clip 6: both whispers failed (2 and 1 of 10: "alien vocalizations", "a single person shushing"); a crowd's murmur as a rumble, as clip 3's worked)
  'sfx-court-whisper-3': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Outdoor crowd ambience in a palace garden: a hundred courtiers murmuring quietly among themselves, a low, soft, indistinct rumble of hushed conversation, nobody speaks clearly, light breeze.' },
  // (clip 5: the listener heard every hawk take as a person screaming or a child squealing; a falcon's chatter and a bird's rasp, as birds)
  'sfx-hawk-5': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Bird field recording on a mountain cliff: a peregrine falcon calls in a fast, harsh chatter, "kak-kak-kak-kak-kak", a bird of prey, far away across a valley. Wind. No human sounds.' },
  'sfx-hawk-6': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Wildlife recording: a bird of prey high in the sky over mountains, one long raspy hawk screech that descends in pitch, "kreeeeeeaaah", an animal, not a person, birdsong, distant, with wind.' },
  // (sfx-hawk was only wind (3 of 10); sfx-hawk-2 a hawk close, twice (6 of 10): a lone cry asked for as far-off, twice more)
  'sfx-hawk-3': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Nature documentary field recording: a lone hawk far away high over a mountain gives one long, thin, piercing cry, "kree-eee-eer", very distant, then silence. No other birds.' },
  'sfx-hawk-4': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Field recording, a quiet mountain top: one eagle cries once from very far away, a single faint, high, drawn-out scream carried on the wind, then silence.' },
  'sfx-summit-wind': { model: 'bytedance-seed/seed-audio-1-5', prompt: 'Field recording on an exposed mountain summit: steady high wind blowing over bare rock and stone, gusts rising and falling, nothing else.' },
};

/** Pink noise (Paul Kellet's filter), 4 s, looped by its users. */
function pinkBuffer(ctx, seed) {
  let s = seed >>> 0 || 1; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
  const b = ctx.createBuffer(1, SR * 4, SR), d = b.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
  for (let i = 0; i < d.length; i++) { const w = rnd() * 2 - 1; b0 = .99886 * b0 + w * .0555179; b1 = .99332 * b1 + w * .0750759; b2 = .969 * b2 + w * .153852; b3 = .8665 * b3 + w * .3104856; b4 = .55 * b4 + w * .5329522; b5 = -.7616 * b5 - w * .016898; d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * .5362) * .11; b6 = w * .115926; }
  return b;
}
/** The first sample over 30% of a recording's peak: where a bark or a grunt "lands". */
function onsetOf(buf) {
  const d = buf.getChannelData(0); let m = 0; for (const v of d) m = Math.max(m, Math.abs(v));
  for (let i = 0; i < d.length; i++) if (Math.abs(d[i]) > .3 * m) return i / buf.sampleRate;
  return 0;
}

/**
 * Mix a clip. { frames, fps, lines (the story's, with start and the recordings' ids), sound (the clip's SOUND), seed,
 * levels: { voice, story, amb, music, master } in dB (each stem's gain; master: the whole mix, set from the measured
 * loudness), duck: { amb, music } in dB under a line, open (s: the movie's first clip only), only }.
 * Returns { buffer, report: { sweeps, cues, voiced, of, length } }: `cues` is what was scheduled, each with its real
 * start and end (a recording's from its decoded length), `meaningful` for the 3-second rule (guideline 13).
 */
export async function mixClip({ frames, fps, lines = [], sound = [], seed = 101, levels = {}, duck = {}, only = null, edge = .006, open = 0, lineGain = {}, ceil = null }) {
  const n = Math.round(frames / fps * SR), dur = n / SR;
  const ctx = new OfflineAudioContext(2, n, SR);
  const L = { voice: 0, story: -6, amb: -12, music: -14, master: 0, ...levels }, D = { amb: -6, music: -8, ...duck };
  // the master: the seam's edge only (no compressor: its look-ahead would move the sound against the picture)
  const master = ctx.createGain();
  const M0 = dB(L.master);
  master.gain.setValueAtTime(0, 0); master.gain.linearRampToValueAtTime(M0, edge); master.gain.setValueAtTime(M0, dur - edge); master.gain.linearRampToValueAtTime(0, dur);
  // (clip 5, the loudness step: `ceil`, dBFS, a ceiling for the master: a sample-by-sample soft clip, linear to 6 dB under the ceiling and
  // bending to it above (tanh), so it adds no delay and moves nothing against the picture; off unless the clip's MIX sets it)
  if (ceil != null) {
    const c = dB(ceil), k = dB(ceil - 6), n = 32769, curve = new Float32Array(n);
    for (let i = 0; i < n; i++) { const x = (i / (n - 1)) * 2 - 1, a = Math.abs(x); curve[i] = Math.sign(x) * (a <= k ? a : k + (c - k) * Math.tanh((a - k) / (c - k))); }
    const ws = ctx.createWaveShaper(); ws.curve = curve; ws.oversample = 'none'; master.connect(ws).connect(ctx.destination);
  } else master.connect(ctx.destination);
  const stems = {}, duckers = {};
  for (const k of ['voice', 'story', 'amb', 'music']) {
    const g = ctx.createGain(), lv = only && !only.includes(k) ? 0 : dB(L[k]) * REF[k];
    if (open && lv && (k === 'amb' || k === 'music')) { g.gain.setValueAtTime(0, 0); g.gain.linearRampToValueAtTime(lv, open); } else g.gain.value = lv;
    const dk = ctx.createGain(); dk.gain.value = 1; dk.connect(g).connect(master); stems[k] = dk; duckers[k] = dk;
  }
  // one epicSound kit per stem it feeds, so each stem keeps its own reverb (and can be measured alone)
  const K = { amb: createEpicSound(ctx, { seed, master: stems.amb }), music: createEpicSound(ctx, { seed: seed + 1, master: stems.music }), fx: createEpicSound(ctx, { seed: seed + 2, master: stems.story }) };
  K.fx.hall.disconnect(); // the story sounds: a courtyard's room only (1.1 s), so a tail never reaches the next clip
  const pink = pinkBuffer(ctx, seed + 3);
  let s = (seed * 9301 + 49297) >>> 0 || 1; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647, rr = (a, b) => a + (b - a) * rnd();
  const cache = new Map();
  const load = async (dir, id) => { if (!cache.has(id)) cache.set(id, (async () => { try { return await ctx.decodeAudioData(await (await fetch(`${BASE()}${dir}${id}.wav`)).arrayBuffer()); } catch { return null; } })()); return cache.get(id); };
  const cues = [], M = { ctx, K, stems, pink, rnd, rr, dur, load, cues, onsetOf, edge };

  // the lines: dry, centred, at their starts; the beds duck under each (SOUND_EFFECTS.md §3)
  let voiced = 0;
  for (const l of lines) {
    const buf = await load(AUDIO_DIR, l.id); if (!buf) { cues.push({ kind: 'VOICE', id: l.id, from: l.start, to: l.start, missing: true, meaningful: true }); continue; }
    voiced++;
    const src = ctx.createBufferSource(); src.buffer = buf; src.start(l.start);
    // (clip 3, round 01 fix, A-05) a line named in `lineGain` (dB) through its own gain; any other straight to the stem
    if (lineGain[l.id]) { const lg = ctx.createGain(); lg.gain.value = dB(lineGain[l.id]); src.connect(lg).connect(stems.voice); } else src.connect(stems.voice);
    const end = l.start + buf.duration;
    cues.push({ kind: 'VOICE', id: l.id, who: l.who ?? 'narrator', from: +l.start.toFixed(3), to: +end.toFixed(3), meaningful: true, what: l.en });
    for (const k of ['amb', 'music']) { const g = duckers[k].gain; g.setTargetAtTime(dB(D[k]), Math.max(0, l.start - .12), .06); g.setTargetAtTime(1, end + .05, .3); }
  }
  // the cues
  for (const c of sound) {
    const r = RECIPES[c.recipe]; if (!r) { if (c.recipe) throw new Error(`no sound recipe ${c.recipe}`); continue; }
    const before = cues.length;
    await r(M, c);
    for (const q of cues.slice(before)) Object.assign(q, { kind: c.kind, recipe: c.recipe, meaningful: !!c.meaningful, what: q.what ?? c.what });
    if (cues.length === before) cues.push({ kind: c.kind, recipe: c.recipe, from: c.from ?? c.at, to: c.to ?? c.at, meaningful: !!c.meaningful, what: c.what });
  }
  for (const q of cues) if (q.to > dur + 1e-3) throw new Error(`cue ${q.recipe ?? q.id} runs ${(q.to - dur).toFixed(2)} s past the clip's end (the joining rule)`);
  const buffer = await ctx.startRendering();
  return { buffer, report: { sweeps: [...K.amb.sweeps, ...K.music.sweeps, ...K.fx.sweeps], cues: cues.sort((a, b) => a.from - b.from), voiced, of: lines.length, length: n, seconds: dur, levels: L, duck: D } };
}

// ---------------------------------------------------------------------------------------------------- the recipes
// Each is (M, cue) => schedules sound and pushes what it scheduled to M.cues ({ from, to, what }). `gain` in a cue is
// in dB against the recipe's own level; `pan` -1..1.
const out = (M, stem, pan = 0) => { if (!pan) return M.stems[stem]; const p = M.ctx.createStereoPanner(); p.pan.value = clamp(pan, -1, 1); p.connect(M.stems[stem]); return p; };
/** A gain that is at full level from `from` to `to`, with a 30 ms cross at each end (a cut, not a fade); at the clip's
 *  own start and end it is simply on (the master's edge is the only ramp there). */
function span(M, from, to, peak, into, x = .03) {
  const g = M.ctx.createGain(), a = from <= M.edge ? 0 : from, b = to >= M.dur - M.edge ? M.dur : to;
  g.gain.setValueAtTime(a ? 0 : peak, 0);
  if (a) { g.gain.setValueAtTime(0, Math.max(0, a - x / 2)); g.gain.linearRampToValueAtTime(peak, a + x / 2); }
  if (b < M.dur) { g.gain.setValueAtTime(peak, b - x / 2); g.gain.linearRampToValueAtTime(0, b + x / 2); }
  g.connect(into); return g;
}
/** Two bands of pink noise breathing slowly (epicSound's wind, made to start and stop on a cut). high: its pitch. */
/** (clip 5 fix round, A-01) a gain node in front of `dest` that dips `dB` under each of `dips` [[from, to, dB, ramp]]: the bed gives way under a small sound */
function dipNode(M, dips, dest) {
  if (!dips?.length) return dest;
  const d = M.ctx.createGain(); d.gain.setValueAtTime(1, 0); d.connect(dest);
  for (const [a, b, x, ramp = .1] of dips) { d.gain.setValueAtTime(1, a); d.gain.linearRampToValueAtTime(dB(x), a + ramp); d.gain.setValueAtTime(dB(x), Math.max(a + ramp, b - ramp)); d.gain.linearRampToValueAtTime(1, b); }
  return d;
}
function windBed(M, from, to, { gain = .12, high = 1, pan = 0, gust = 0, stem = 'amb', dips = null } = {}) {
  const { ctx } = M, g = span(M, from, to, 1, dipNode(M, dips, out(M, stem, pan)));
  for (const [f, q, gg, lfo] of [[350 * high, .7, 1, .13], [900 * high, 3, .45, .21], ...(gust ? [[1600 * high, 1.2, .35 * gust, .37]] : [])]) {
    const src = ctx.createBufferSource(); src.buffer = M.pink; src.loop = true;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = q; bp.frequency.value = f;
    const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = lfo; lg.gain.value = f * .45; l.connect(lg).connect(bp.frequency);
    const sw = ctx.createGain(); sw.gain.value = .6 * gain * gg; const l2 = ctx.createOscillator(), l2g = ctx.createGain(); l2.frequency.value = lfo * .7; l2g.gain.value = .4 * gain * gg; l2.connect(l2g).connect(sw.gain);
    src.connect(bp).connect(sw).connect(g);
    const t0 = Math.max(0, from - .05), t1 = Math.min(M.dur, to + .05);
    src.start(t0, M.rnd() * 3); src.stop(t1); l.start(t0); l.stop(t1); l2.start(t0); l2.stop(t1);
  }
}
/** A recording (a voice or a sound model's take) placed at `at`; align: 'onset' puts its first loud sample on `at`. */
async function place(M, dir, id, at, { gain = 0, pan = 0, stem = 'story', room = 0, align = 'start', rate = 1, from, to, offset = 0 } = {}) {
  const buf = await M.load(dir, id); if (!buf) { M.cues.push({ id, from: at, to: at, missing: true }); return null; }
  const src = M.ctx.createBufferSource(); src.buffer = buf; src.playbackRate.value = rate;
  const t = Math.max(0, align === 'onset' ? at - onsetOf(buf) / rate : at);
  const g = M.ctx.createGain(); g.gain.value = dB(gain); const o = out(M, stem, pan);
  if (from != null) { const w = span(M, from, to, 1, o); src.connect(g).connect(w); src.start(from, offset); src.stop(Math.min(M.dur, to + .05)); M.cues.push({ id, from, to }); return buf; }
  src.connect(g).connect(o);
  if (room) { const rs = M.ctx.createGain(); rs.gain.value = room; g.connect(rs).connect(stem === 'story' ? M.K.fx.room : M.K.amb.room); }
  src.start(t); M.cues.push({ id, from: +t.toFixed(3), to: +(t + buf.duration / rate).toFixed(3) });
  return buf;
}

/** A body that rings for a moment when struck (wood): a narrow band of noise (epicSound's own knock, which it does not export). */
const knock = (M, K, t, { f = 340, q = 2.5, len = .07, gain = .3, p = 0 } = {}) => K.noise(t, .003, { f0: f * M.rr(.95, 1.05), type: 'bandpass', q, gain, a: .001, r: len, p, pink: true });

export const RECIPES = {
  // (2026-12-09, clip 15 round 09, B-56: "replace the strange mysterious sound at the beginning [with] just normal army rushing sound".
  // An ordinary army's rush as the army-rush-battle skill's test makes its charge (skillTests/armyRushBattleFilm.js soundtrack(): epicSound's
  // steps at 9 a second, its march, its roar): several files of running feet across the picture, their gear, a roar of many voices every few
  // seconds; no rasp, click or drone. { from, to, gain, files 4, rate 9, every 2.8 (s between roars), what })
  armyRush: (M, c) => {
    // (round 09c: four streams at 9 steps a second were heard as a machine gun. Now a crowd of single runners: `runners` (36) streams of
    // epicSound's steps, each at a runner's cadence, 2.6-3.2 a second, its own start, level (over 12 dB, most of them quiet) and place; the
    // quieter half far off, through a low-pass; a dense uneven patter, never one rhythm. Over it a few roars of many voices at uneven times,
    // under the feet, and the rattle of mail here and there)
    const K = M.K.fx, g = dB(c.gain ?? 0), a = c.from, b = c.to, n = c.runners ?? 36;
    const lp = M.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 700; lp.connect(M.stems.story);
    const far = createEpicSound(M.ctx, { seed: 1500 + Math.floor(a * 10), master: lp }); far.hall.disconnect();
    for (let i = 0; i < n; i++) { const rate = M.rr(2.6, 3.2), drop = 12 * Math.pow(M.rnd(), .6), kit = drop > 6 ? far : K;
      kit.steps(a + M.rr(0, 1 / rate), b, { rate, gain: .3 * g * dB(-drop) * (kit === far ? 1.6 : 1), p: M.rr(-.9, .9) }); }
    for (let t = a + M.rr(.3, 1.2); t < b - .8; t += M.rr(1.6, 4.2)) K.roar(t, Math.min(M.rr(1.4, 2.6), b - t), { gain: (c.roar ?? .08) * g, voices: 20, pitch: M.rr(.8, 1), vowel: 'ao'[Math.floor(M.rnd() * 2)], p: M.rr(-.6, .6) });
    for (let t = a + M.rr(0, .5); t < b - .3; t += M.rr(.25, .9)) K.mail(t, { gain: .05 * g * M.rr(.4, 1), p: M.rr(-.8, .8), n: 5 });
    M.cues.push({ from: a, to: b, what: c.what });
  },
  // ---- ambience (does not count for the 3-second rule)
  /** wind high over the land: { from, to, gain, high, gust } */
  wind: (M, c) => { windBed(M, c.from, c.to, { gain: dB(c.gain ?? 0) * .12, high: c.high ?? 1, pan: c.pan ?? 0, gust: c.gust ?? 0, dips: c.dips }); M.cues.push({ from: c.from, to: c.to }); },
  /** city bells far below: struck partials through the distance (no hum under 200 Hz), { at: [t...], note } */
  bells: (M, c) => {
    const hp = M.ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 260; const lp = M.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600; hp.connect(lp).connect(M.K.amb.amb);
    for (const [i, t] of c.at.entries()) { M.K.amb.bell(t, c.notes?.[i % c.notes.length] ?? c.note ?? 'D4', { gain: dB(c.gain ?? 0) * .12, out: hp, p: (c.pan ?? 0) + M.rr(-.15, .15) }); M.cues.push({ from: t, to: Math.min(M.dur, t + 3.5), what: 'a bell far below' }); }
  },
  /** a recording from a sound model (SFX_TAKES), played from `from` to `to` (cut, not faded), from `offset` into it */
  take: async (M, c) => { await place(M, SFX_DIR, c.take, c.from, { gain: c.gain ?? 0, pan: c.pan ?? 0, stem: c.stem ?? 'amb', from: c.from, to: c.to, offset: c.offset ?? 0 }); },
  /** (the music trial, 2026-12-03; clip 1's own mix does not use it) a music model's piece, fitted to the clip offline
   *  (clips/musicFit.py: cut on its beats and crossfaded, never stretched; exactly the clip's length) and played whole
   *  from 0 on the music stem, so it ducks under the lines and comes up with the opening as the orchestra does:
   *  { id, gain, end }: public/cinema-broken-g4/music/<id>.wav; the stem is the file at the stem's level
   *  (levels.music + gain), without the lift the quiet orchestra needs (REF.music) */
  musicTake: async (M, c) => {
    const buf = await M.load(c.dir ?? 'cinema-broken-g4/music/', c.id); if (!buf) { M.cues.push({ id: c.id, from: 0, to: 0, missing: true }); return; }
    const src = M.ctx.createBufferSource(), g = M.ctx.createGain(); src.buffer = buf; g.gain.value = dB(c.gain ?? 0) / REF.music;
    src.connect(g).connect(M.stems.music); src.start(0);
    M.cues.push({ id: c.id, from: c.from ?? 0, to: +Math.min(M.dur, c.end ?? buf.duration).toFixed(3) });
  },
  /** lava: a slow bubble (a narrow band of noise swelling and bursting, fixed in pitch) and a spit of crackle */
  lava: (M, c) => {
    const K = M.K.amb, g = dB(c.gain ?? 0), o = out(M, 'amb', c.pan ?? 0);
    for (let t = c.from + M.rr(.05, .3); t < c.to - .35; t += M.rr(.55, 1.1)) {
      const f = M.rr(260, 420); K.noise(t, M.rr(.08, .16), { f0: f, type: 'bandpass', q: 4, gain: .05 * g, a: .05, r: .07, pink: true, out: o, p: M.rr(-.4, .4) });
      K.noise(t + .14, .004, { f0: f * 2.2, type: 'bandpass', q: 2, gain: .04 * g, a: .001, r: .03, pink: true, out: o });
      if (M.rnd() < .6) for (let k = 0; k < 4; k++) K.noise(t + .16 + M.rr(0, .12), .003, { f0: M.rr(1800, 4200), type: 'bandpass', q: 1.2, gain: .025 * g * M.rr(.4, 1), a: .001, r: .02, out: o, p: M.rr(-.5, .5) });
    }
    K.noise(c.from, c.to - c.from, { f0: 520, type: 'bandpass', q: .6, gain: .02 * g, a: .005, r: .02, pink: true, out: o }); // the heat's low hiss
    M.cues.push({ from: c.from, to: c.to });
  },
  /** banners cracking in the wind: cloth snapping, irregular */
  flags: (M, c) => {
    const K = M.K.amb, g = dB(c.gain ?? 0), o = out(M, 'amb', c.pan ?? 0);
    for (let t = c.from + M.rr(.1, .5); t < c.to - .1; t += M.rr(.35, 1.2)) { K.noise(t, .02, { f0: M.rr(700, 1400), type: 'bandpass', q: .9, gain: .05 * g, a: .002, r: .06, pink: true, out: o, p: M.rr(-.6, .6) }); K.noise(t + .03, .05, { f0: M.rr(400, 800), type: 'bandpass', q: .7, gain: .025 * g, a: .01, r: .08, pink: true, out: o }); }
    M.cues.push({ from: c.from, to: c.to });
  },
  /** the sea: waves washing in (epicSound waves, cut to the span) */
  surf: (M, c) => {
    const K = M.K.amb, w = span(M, c.from, c.to, dB(c.gain ?? 0), out(M, 'amb', c.pan ?? 0));
    for (let t = c.from - .6; t < c.to; t += M.rr(1.0, 1.6)) K.noise(Math.max(0, t), .8, { f0: M.rr(700, 1100), type: 'lowpass', gain: .1, a: .45, r: .7, pink: true, out: w, p: M.rr(-.5, .5) });
    M.cues.push({ from: c.from, to: c.to });
  },
  /** a hammer on an anvil in a smithy, some way off: a bright knock and short inharmonic steel partials */
  anvil: (M, c) => {
    const K = M.K.amb, g = dB(c.gain ?? 0);
    const lp = M.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 5000; lp.connect(out(M, 'amb', c.pan ?? 0));
    for (const t of c.at) { K.noise(t, .004, { f0: 3200, type: 'bandpass', q: 1.2, gain: .12 * g, a: .001, r: .03, pink: true, out: lp }); K.membrane(t, 880 * M.rr(.99, 1.01), [[1, 1, .5], [2.76, .5, .35], [5.4, .3, .2], [8.9, .18, .12]], { gain: .02 * g, out: lp, strike: 5000, sag: 0 }); M.cues.push({ from: t, to: t + .5, what: 'the hammer on the anvil' }); }
  },

  // ---- story sounds (they count for the 3-second rule: `meaningful: true` in the cue)
  /** one recording at its cue, its first loud sample on `at` ({ id, at, gain, pan, room }) */
  voice: async (M, c) => { await place(M, AUDIO_DIR, c.id, c.at, { gain: c.gain ?? 0, pan: c.pan ?? 0, stem: 'story', room: c.room ?? .25, align: 'onset' }); },
  /** many men at once from a few recordings: each recording twice, a little higher and lower, on the same beat within
   *  `spread` seconds, spread across the stereo field; a breath of chest noise under it ({ ids, at, spread, gain }) */
  crowd: async (M, c) => {
    const o = M.ctx.createGain(); o.gain.value = dB(c.gain ?? 0) / Math.sqrt(c.ids.length * 2); o.connect(M.stems.story);
    const rs = M.ctx.createGain(); rs.gain.value = c.room ?? .35; o.connect(rs).connect(M.K.fx.room);
    let first = Infinity, last = 0;
    for (const [i, id] of c.ids.entries()) for (const k of [0, 1]) {
      const buf = await M.load(AUDIO_DIR, id); if (!buf) continue;
      const rate = 2 ** ((k ? -1 : 1) * M.rr(.25, .7) / 12), src = M.ctx.createBufferSource(); src.buffer = buf; src.playbackRate.value = rate;
      const t = Math.max(0, c.at - onsetOf(buf) / rate + M.rr(0, c.spread ?? .03));
      const p = M.ctx.createStereoPanner(); p.pan.value = clamp(((i + k * .5) / c.ids.length) * 1.4 - .7 + M.rr(-.1, .1), -1, 1);
      const g = M.ctx.createGain(); g.gain.value = M.rr(.65, 1); src.connect(g).connect(p).connect(o); src.start(t);
      first = Math.min(first, t); last = Math.max(last, t + buf.duration / rate);
    }
    for (let k = 0; k < 5; k++) M.K.fx.grunt(c.at + M.rr(0, .04), { gain: .05 * dB(c.gain ?? 0), pitch: M.rr(.8, 1.1), len: .2, p: M.rr(-.6, .6) });
    M.cues.push({ from: +first.toFixed(3), to: +last.toFixed(3), what: c.what });
  },
  /** a hundred wooden crossbow stocks brought up at once: the rush of cloth, one sharp clack (many knocks inside 45 ms
   *  round a hard one), the steel prods' fittings, then leather creaking (about 0.4 s) */
  crossbowRaise: (M, c) => {
    // (2026-12-03, measured: at the first levels the clack was 17 dB under the grunt that follows it and could not be
    // heard as a clack; the knocks are now 19 dB up, the fittings and the leather 12 dB, the cloth 10 dB)
    const K = M.K.fx, g = dB(c.gain ?? 0), t = c.at;
    K.noise(t - .16, .1, { f0: 900, type: 'bandpass', q: .6, gain: .19 * g, a: .08, r: .05, pink: true }); // sleeves and straps moving
    knock(M, K, t, { f: 640, q: 2.2, len: .06, gain: 4.5 * g });
    K.noise(t, .004, { f0: 2400, type: 'bandpass', q: .9, gain: 2.7 * g, a: .001, r: .025, pink: true });
    for (let k = 0; k < 26; k++) knock(M, K, t + M.rr(-.02, .045), { f: M.rr(480, 900), q: M.rr(1.8, 3), len: M.rr(.03, .06), gain: 1.45 * g * M.rr(.4, 1), p: M.rr(-.8, .8) });
    K.mail(t + .01, { gain: .24 * g, len: .12, n: 10 });
    K.bowCreak(t + .05, { len: .4, gain: .48 * g, p: M.rr(-.3, .3) }); // leather (straps, grips) creaking as the stocks settle
    M.cues.push({ from: +(t - .16).toFixed(3), to: +(t + .5).toFixed(3) });
  },

  // ---- clip 2 (2026-12-03): Chu's frog, Qi's coins, Yan's gate and howl, Jin's forge and yard. Filtered noise and
  // struck resonators only (no pitch slides, no low ring), or a stretch of a sound model's take. A recipe that takes
  // `stem: 'amb'` is background (it does not count, and ducks under the lines); otherwise it is a story sound.
  /** a take played for longer than it runs: from `offset`; each time it reaches `loopAt` it crosses (`xf` s) back to
   *  `loopTo`; at full level from `from` to `to` (a cut at each end, as `take`) ({ take, from, to, offset, loopAt, loopTo, xf, gain, pan }) */
  takeLoop: async (M, c) => {
    const buf = await M.load(SFX_DIR, c.take); if (!buf) { M.cues.push({ id: c.take, from: c.from, to: c.to, missing: true }); return; }
    const o = span(M, c.from, c.to, dB(c.gain ?? 0), out(M, c.stem ?? 'amb', c.pan ?? 0)), xf = c.xf ?? .5;
    const loopAt = c.loopAt ?? buf.duration - .3, loopTo = c.loopTo ?? .5;
    let t = c.from, off = c.offset ?? 0, first = true;
    while (t < c.to - 1e-3) {
      const run = loopAt - off, last = t + run >= c.to, g = M.ctx.createGain(), src = M.ctx.createBufferSource();
      src.buffer = buf; src.connect(g).connect(o);
      if (first) g.gain.setValueAtTime(1, 0); else { g.gain.setValueAtTime(0, 0); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + xf); }
      if (!last) { g.gain.setValueAtTime(1, t + run - xf); g.gain.linearRampToValueAtTime(0, t + run); }
      src.start(t, off); src.stop(Math.min(M.dur, (last ? c.to : t + run) + .05));
      M.cues.push({ id: c.take, from: +t.toFixed(3), to: +Math.min(c.to, t + run).toFixed(3), what: `${c.take} from ${off.toFixed(2)} s` });
      t += run - xf; off = loopTo; first = false;
    }
  },
  /** a stretch of a sound model's take as one sound: from `offset` into it, put on `at`, `len` seconds of it, its last
   *  `fade` seconds faded out ({ take, at, offset, len, fade, fadeIn, gain, pan, stem, room }) */
  takeSlice: async (M, c) => {
    const buf = await M.load(SFX_DIR, c.take); if (!buf) { M.cues.push({ id: c.take, from: c.at, to: c.at, missing: true }); return; }
    const off = c.offset ?? 0, len = Math.min(c.len ?? buf.duration - off, buf.duration - off), fade = c.fade ?? .1, t = c.at, peak = dB(c.gain ?? 0);
    const g = M.ctx.createGain(), stem = c.stem ?? 'story';
    g.gain.setValueAtTime(0, 0); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + (c.fadeIn ?? .01));
    g.gain.setValueAtTime(peak, t + len - fade); g.gain.linearRampToValueAtTime(0, t + len); g.connect(out(M, stem, c.pan ?? 0));
    if (c.room) { const rs = M.ctx.createGain(); rs.gain.value = c.room; g.connect(rs).connect(stem === 'story' ? M.K.fx.room : M.K.amb.room); }
    const src = M.ctx.createBufferSource(); src.buffer = buf; src.connect(g); src.start(t, off); src.stop(t + len + .02);
    M.cues.push({ id: c.take, from: +t.toFixed(3), to: +(t + len).toFixed(3) });
  },
  /** (clip 3) `takeSlice` through a filter: `hp` and `lp` (Hz) cut what is under and over the sound, so a chest's
   *  boom below 150 Hz is a wooden knock and a dull rustle is silk; `rate` plays it slower or faster (pitch and length
   *  together; `len` is then the time it plays for) ({ ...takeSlice's, hp, lp, rate }) */
  takeTone: async (M, c) => {
    const buf = await M.load(SFX_DIR, c.take); if (!buf) { M.cues.push({ id: c.take, from: c.at, to: c.at, missing: true }); return; }
    const off = c.offset ?? 0, rest = (buf.duration - off) / (c.rate ?? 1), len = Math.min(c.len ?? rest, rest), fade = c.fade ?? .1, t = c.at, peak = dB(c.gain ?? 0);
    const g = M.ctx.createGain(), stem = c.stem ?? 'story';
    g.gain.setValueAtTime(0, 0); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + (c.fadeIn ?? .01));
    g.gain.setValueAtTime(peak, t + len - fade); g.gain.linearRampToValueAtTime(0, t + len); g.connect(out(M, stem, c.pan ?? 0));
    if (c.room) { const rs = M.ctx.createGain(); rs.gain.value = c.room; g.connect(rs).connect(stem === 'story' ? M.K.fx.room : M.K.amb.room); }
    let head = g;
    for (const [type, f] of [['lowpass', c.lp], ['highpass', c.hp]]) if (f) { const b = M.ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = .707; b.connect(head); head = b; }
    const src = M.ctx.createBufferSource(); src.buffer = buf; if (c.rate) src.playbackRate.value = c.rate; src.connect(head); src.start(t, off); src.stop(t + len + .02);
    M.cues.push({ id: c.take, from: +t.toFixed(3), to: +(t + len).toFixed(3) });
  },
  /** (clip 3, round 01 fix, A-03) `takeLoop` through a filter (`lp`, `hp`, Hz: a low-pass keeps walla a hum, with no
   *  word understood) and with dips: [[from, to, dB, ramp], ...], the bed `dB` down from `from` (reached `ramp` s later)
   *  and back by `to` ({ ...takeLoop's, lp, hp, dips }) */
  takeLoopTone: async (M, c) => {
    const buf = await M.load(SFX_DIR, c.take); if (!buf) { M.cues.push({ id: c.take, from: c.from, to: c.to, missing: true }); return; }
    const o = span(M, c.from, c.to, dB(c.gain ?? 0), out(M, c.stem ?? 'amb', c.pan ?? 0)), xf = c.xf ?? .5;
    const dip = M.ctx.createGain(); dip.gain.setValueAtTime(1, 0); dip.connect(o);
    for (const [a, b, d, ramp = .3] of c.dips ?? []) { dip.gain.setValueAtTime(1, a); dip.gain.linearRampToValueAtTime(dB(d), a + ramp); dip.gain.setValueAtTime(dB(d), Math.max(a + ramp, b - ramp)); dip.gain.linearRampToValueAtTime(1, b); M.cues.push({ id: c.take, from: a, to: b, what: `${c.take} ${d} dB` }); }
    let head = dip;
    for (const [type, f] of [['lowpass', c.lp], ['highpass', c.hp]]) if (f) { const q = M.ctx.createBiquadFilter(); q.type = type; q.frequency.value = f; q.Q.value = .707; q.connect(head); head = q; }
    const loopAt = c.loopAt ?? buf.duration - .3, loopTo = c.loopTo ?? .5;
    let t = c.from, off = c.offset ?? 0, first = true;
    while (t < c.to - 1e-3) {
      const run = loopAt - off, last = t + run >= c.to, g = M.ctx.createGain(), src = M.ctx.createBufferSource();
      src.buffer = buf; src.connect(g).connect(head);
      if (first) g.gain.setValueAtTime(1, 0); else { g.gain.setValueAtTime(0, 0); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + xf); }
      if (!last) { g.gain.setValueAtTime(1, t + run - xf); g.gain.linearRampToValueAtTime(0, t + run); }
      src.start(t, off); src.stop(Math.min(M.dur, (last ? c.to : t + run) + .05));
      M.cues.push({ id: c.take, from: +t.toFixed(3), to: +Math.min(c.to, t + run).toFixed(3), what: `${c.take} from ${off.toFixed(2)} s` });
      t += run - xf; off = loopTo; first = false;
    }
  },
  /** (clip 2, round 01 fix) pieces of one take joined end to end with short crossfades, as one sound put on `at`: a
   *  long recorded howl made as short as its picture by keeping its onset and its rise and leaving out the flat middle
   *  (each join where the pitch and level match). The first piece fades in over `fadeIn`, the last out over `fade`
   *  ({ take, at, pieces: [[from, to], ...], xf, fadeIn, fade, gain, pan, stem, room }) */
  takeSplice: async (M, c) => { // (clip 4: `dir: 'audio'` splices a recorded line, its pauses left out)
    const buf = await M.load(c.dir === 'audio' ? AUDIO_DIR : SFX_DIR, c.take); if (!buf) { M.cues.push({ id: c.take, from: c.at, to: c.at, missing: true }); return; }
    const stem = c.stem ?? 'story', xf = c.xf ?? .06, o = M.ctx.createGain(); o.gain.value = dB(c.gain ?? 0); o.connect(out(M, stem, c.pan ?? 0));
    if (c.room) { const rs = M.ctx.createGain(); rs.gain.value = c.room; o.connect(rs).connect(stem === 'story' ? M.K.fx.room : M.K.amb.room); }
    let t = c.at;
    c.pieces.forEach(([a, b], i) => {
      const last = i === c.pieces.length - 1, len = Math.min(b, buf.duration) - a, fi = i ? xf : (c.fadeIn ?? .01), fo = last ? (c.fade ?? .1) : xf;
      const g = M.ctx.createGain(), src = M.ctx.createBufferSource(); src.buffer = buf; src.connect(g).connect(o);
      g.gain.setValueAtTime(0, 0); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + fi);
      g.gain.setValueAtTime(1, t + len - fo); g.gain.linearRampToValueAtTime(0, t + len);
      src.start(t, a); src.stop(Math.min(M.dur, t + len + .02));
      t += last ? len : len - xf;
    });
    M.cues.push({ id: c.take, from: +c.at.toFixed(3), to: +t.toFixed(3), what: `${c.take} ${c.pieces.map(p => p.join('-')).join(', ')} s` });
  },
  /** (clip 2, round 01 fix) the same stretch of a take put on each of several times: one oar stroke on each catch, one
   *  footfall on each step; background (the ambience stem) unless `stem` says otherwise; heard only from `from` to `to`
   *  when they are given (its shots) ({ take, at: [t...], offset, len, fadeIn, fade, gain, pan, from, to, stem }) */
  takeHits: async (M, c) => {
    const buf = await M.load(SFX_DIR, c.take); if (!buf) { M.cues.push({ id: c.take, from: c.at[0], to: c.at[0], missing: true }); return; }
    const stem = c.stem ?? 'amb', off = c.offset ?? 0, len = Math.min(c.len ?? .5, buf.duration - off), fade = c.fade ?? .1;
    const o = c.from != null ? span(M, c.from, c.to, dB(c.gain ?? 0), out(M, stem, c.pan ?? 0)) : (() => { const g = M.ctx.createGain(); g.gain.value = dB(c.gain ?? 0); g.connect(out(M, stem, c.pan ?? 0)); return g; })();
    for (const t of c.at) {
      if (c.from != null && (t + len < c.from || t > c.to)) continue;
      const g = M.ctx.createGain(), src = M.ctx.createBufferSource(); src.buffer = buf; src.connect(g).connect(o);
      g.gain.setValueAtTime(0, 0); g.gain.setValueAtTime(0, Math.max(0, t)); g.gain.linearRampToValueAtTime(1, Math.max(0, t) + (c.fadeIn ?? .005));
      g.gain.setValueAtTime(1, t + len - fade); g.gain.linearRampToValueAtTime(0, t + len);
      if (t >= 0) src.start(t, off); else src.start(0, off - t);
      src.stop(Math.min(M.dur, t + len + .02));
      M.cues.push({ id: c.take, from: +Math.max(c.from ?? 0, t).toFixed(3), to: +Math.min(c.to ?? M.dur, t + len).toFixed(3) });
    }
  },
  /** a big frog's tongue: out with a wet flick on `snap`, a wet smack on the catch (`at`), back with a slurp and the
   *  mouth shutting on `back` ({ snap, at, back, gain, pan }) */
  frogTongue: (M, c) => {
    const K = M.K.fx, g = dB(c.gain ?? 0), p = c.pan ?? 0;
    K.noise(c.snap, .03, { f0: 1700, type: 'bandpass', q: .8, gain: .5 * g, a: .004, r: .04, pink: true, p }); // the flick out
    K.noise(c.at, .003, { f0: 2600, type: 'bandpass', q: 1.2, gain: 2.4 * g, a: .001, r: .02, pink: true, p }); // the smack: a wet click
    K.noise(c.at + .002, .02, { f0: 700, type: 'bandpass', q: 1.4, gain: 2 * g, a: .002, r: .06, pink: true, p }); // and its body
    K.noise(c.back, .05, { f0: 900, type: 'bandpass', q: 1.6, gain: .8 * g, a: .01, r: .05, pink: true, p }); // the slurp back
    K.noise(c.back + .05, .003, { f0: 1500, type: 'bandpass', q: 2, gain: 1 * g, a: .001, r: .02, pink: true, p }); // the mouth shutting
    M.cues.push({ from: +c.snap.toFixed(3), to: +(c.back + .12).toFixed(3) });
  },
  /** a big frog's gulp: a low wet "glk" in the throat and the swallow settling (narrow bands of noise at fixed
   *  pitches) ({ at, gain, pan }) */
  frogGulp: (M, c) => {
    const K = M.K.fx, g = dB(c.gain ?? 0), p = c.pan ?? 0, t = c.at;
    K.noise(t, .025, { f0: 380, type: 'bandpass', q: 5, gain: 4 * g, a: .006, r: .06, pink: true, p });
    K.noise(t + .005, .01, { f0: 1100, type: 'bandpass', q: 2.5, gain: 1.2 * g, a: .002, r: .04, pink: true, p });
    K.noise(t + .12, .02, { f0: 330, type: 'bandpass', q: 5, gain: 2.4 * g, a: .006, r: .07, pink: true, p });
    M.cues.push({ from: +t.toFixed(3), to: +(t + .25).toFixed(3) });
  },
  /** a gold coin dropped onto a stack: a bright tick, the struck coin's short ring (soft gold: high modes that die in a
   *  few hundredths) and a little settling chatter ({ at: t or [t...], gain, pan }) */
  coin: (M, c) => {
    const K = M.K.fx, g = dB(c.gain ?? 0), p = c.pan ?? 0;
    for (const t of [].concat(c.at)) {
      K.noise(t, .002, { f0: 5200, type: 'bandpass', q: 1.2, gain: 1.6 * g, a: .001, r: .012, pink: true, p });
      K.membrane(t, 2900 * M.rr(.97, 1.03), [[1, 1, .09], [1.51, .6, .07], [2.13, .45, .05], [2.79, .3, .04]], { gain: .12 * g, out: K.sfx, p, strike: 9000, sag: 0 });
      for (let k = 0; k < 2; k++) { const tt = t + .03 + k * M.rr(.02, .04), kk = 1 - k * .4;
        K.noise(tt, .002, { f0: M.rr(3800, 5600), type: 'bandpass', q: 1.5, gain: .6 * g * kk, a: .001, r: .01, pink: true, p });
        K.membrane(tt, 3300 * M.rr(.95, 1.05), [[1, .6, .03], [1.6, .3, .02]], { gain: .05 * g * kk, out: K.sfx, p, strike: 9000, sag: 0 }); }
      M.cues.push({ from: +t.toFixed(3), to: +(t + .15).toFixed(3) });
    }
  },
  /** teeth on a gold coin: one small hard click and the coin's faint answer ({ at, gain, pan }) */
  bite: (M, c) => {
    const K = M.K.fx, g = dB(c.gain ?? 0), p = c.pan ?? 0, t = c.at;
    K.noise(t, .002, { f0: 3400, type: 'bandpass', q: 1.6, gain: 2 * g, a: .001, r: .008, pink: true, p });
    K.noise(t + .001, .004, { f0: 1500, type: 'bandpass', q: 2.5, gain: 1.2 * g, a: .001, r: .02, pink: true, p });
    K.membrane(t, 2900 * M.rr(.97, 1.03), [[1, .5, .03], [2.13, .25, .02]], { gain: .05 * g, out: K.sfx, p, strike: 9000, sag: 0 });
    M.cues.push({ from: +t.toFixed(3), to: +(t + .05).toFixed(3) });
  },
  /** a quill scratching on paper, background: short strokes of fine high noise ({ from, to, gain, pan }) */
  quill: (M, c) => {
    const K = M.K.amb, g = dB(c.gain ?? 0), p = c.pan ?? 0;
    for (let t = c.from + M.rr(.02, .1); t < c.to - .1; t += M.rr(.14, .32)) K.noise(t, M.rr(.05, .14), { f0: M.rr(3500, 5500), type: 'bandpass', q: 1.3, gain: .03 * g, a: .015, r: .03, p });
    M.cues.push({ from: c.from, to: c.to });
  },
  /** paws (or boots) breaking crusted snow, background: each step a give of the crust and a few tiny cracks ({ from, to, rate, gain, pan }) */
  snowSteps: (M, c) => {
    const K = M.K.amb, g = dB(c.gain ?? 0);
    for (let t = c.from + M.rr(0, .1); t < c.to - .05; t += M.rr(.85, 1.15) / (c.rate ?? 3)) {
      const p = (c.pan ?? 0) + M.rr(-.25, .25);
      K.noise(t, .03, { f0: 650, type: 'lowpass', q: .7, gain: .04 * g, a: .003, r: .05, pink: true, p });
      for (let k = 0; k < 6; k++) K.noise(t + M.rr(0, .05), .002, { f0: M.rr(1800, 4500), type: 'bandpass', q: 1.4, gain: .05 * g * M.rr(.4, 1), a: .001, r: .012, pink: true, p });
    }
    M.cues.push({ from: c.from, to: c.to });
  },
  /** a horse walking on packed earth, background: four hoofbeats a stride, each a dull knock and a little grit ({ from, to, stride, gain, pan }) */
  hooves: (M, c) => {
    const K = M.K.amb, g = dB(c.gain ?? 0), s = c.stride ?? 1.03, p = c.pan ?? 0;
    for (let t0 = c.from; t0 < c.to; t0 += s) for (const d of [0, .27, .5, .77]) { const t = t0 + d * s + M.rr(-.01, .01); if (t >= c.to - .05) break;
      knock(M, K, t, { f: M.rr(380, 520), q: 1.6, len: .04, gain: .1 * g, p }); K.noise(t, .01, { f0: 2200, type: 'bandpass', q: 1, gain: .02 * g, a: .001, r: .03, pink: true, p }); }
    M.cues.push({ from: c.from, to: c.to });
  },
  /** a smith's bellows, background, on each press (`at`: the board fully down): the air pushed out through the nozzle
   *  as the board goes down, the leather creaking; on the lift a softer draw and the valve's flap at the top; heard only
   *  from `from` to `to` when they are given (its shot) ({ at: [t...], from, to, gain, pan }) */
  bellows: (M, c) => {
    const K = M.K.amb, g = dB(c.gain ?? 0), p = c.pan ?? 0, o = c.from != null ? span(M, c.from, c.to, 1, out(M, 'amb', p)) : undefined;
    const tick = (t, f, gain) => K.noise(t, .003, { f0: f * M.rr(.95, 1.05), type: 'bandpass', q: 1.8, gain, a: .001, r: .03, pink: true, p, out: o });
    for (const t of c.at) {
      K.noise(t - .4, .2, { f0: 520, type: 'bandpass', q: .7, gain: .08 * g, a: .15, r: .15, pink: true, p, out: o }); // the push: air through the nozzle
      K.noise(t - .36, .14, { f0: 1400, type: 'bandpass', q: .8, gain: .03 * g, a: .12, r: .12, pink: true, p, out: o });
      for (let k = 0; k < 3; k++) tick(t - .38 + k * .1 + M.rr(0, .03), M.rr(500, 800), .05 * g); // the leather creaking
      K.noise(t + .08, .25, { f0: 700, type: 'bandpass', q: .7, gain: .025 * g, a: .1, r: .1, pink: true, p, out: o }); // the draw as the board lifts
      tick(t + .44, 520, .06 * g); // the valve flaps shut at the top
      M.cues.push({ from: +Math.max(c.from ?? 0, t - .4).toFixed(3), to: +Math.min(c.to ?? M.dur, t + .47).toFixed(3), what: 'the bellows pressed' });
    }
  },
  /** a forge's fire, background: its low roar, cracks and pops (epicSound fire), at full level from `from` to `to` ({ from, to, gain, pan }) */
  forgeFire: (M, c) => {
    const o = span(M, c.from, c.to, 1, out(M, 'amb', c.pan ?? 0));
    M.K.amb.fire(Math.max(0, c.from - 1), c.to - c.from + 1, { gain: .12 * dB(c.gain ?? 0), out: o });
    M.cues.push({ from: c.from, to: c.to });
  },
  /** a drill with axes, background: on each chop the blade through the air and the boots set at once ({ at: [t...], men, lag, gain, pan }) */
  drill: (M, c) => {
    const K = M.K.amb, g = dB(c.gain ?? 0);
    for (const t of c.at) { for (let i = 0; i < (c.men ?? 2); i++) { const tt = t + i * (c.lag ?? .07), p = (c.pan ?? 0) + i * .15;
      K.swish(tt - .1, { gain: .08 * g, len: .16, p, pitch: M.rr(.9, 1.1) }); knock(M, K, tt + .01, { f: M.rr(260, 340), q: 1.4, len: .05, gain: .1 * g, p }); }
      M.cues.push({ from: +(t - .1).toFixed(3), to: +(t + .25).toFixed(3), what: 'the wardens chop' }); }
  },

  // ---- clip 3 (2026-12-03): the court's sounds without words. Two recipes for recordings of voices; the staff, the
  // ember, the silks and the chest are sound-model takes played by `takeHits` and `takeSlice` (story stem)
  /** one recording at its cue, its first loud sample on `at`, cut off `len` seconds after `at` with a `fade` of a few
   *  hundredths (a giggle stopped by a hand over the mouth); its room goes on after the cut ({ id, at, len, fade, gain, pan, room }) */
  voiceCut: async (M, c) => {
    const buf = await M.load(AUDIO_DIR, c.id); if (!buf) { M.cues.push({ id: c.id, from: c.at, to: c.at, missing: true }); return; }
    const off = c.from ?? 0; // (clip 5 fix round: `from`, a start inside the recording, put at `at`; without it the recording's onset is put at `at`)
    const t = off ? c.at : Math.max(0, c.at - onsetOf(buf)), end = Math.min(t + buf.duration - off, c.at + (c.len ?? buf.duration)), fade = c.fade ?? .03, peak = dB(c.gain ?? 0);
    const g = M.ctx.createGain(); g.gain.setValueAtTime(peak, 0); g.gain.setValueAtTime(peak, Math.max(t, end - fade)); g.gain.linearRampToValueAtTime(0, end);
    g.connect(out(M, 'story', c.pan ?? 0));
    if (c.room) { const rs = M.ctx.createGain(); rs.gain.value = c.room; g.connect(rs).connect(M.K.fx.room); }
    const src = M.ctx.createBufferSource(); src.buffer = buf; src.connect(g); src.start(t, off); src.stop(end + .01);
    M.cues.push({ id: c.id, from: +t.toFixed(3), to: +end.toFixed(3) });
  },
  /** a few people at once from a few recordings, as `crowd` but with no chest grunt under them (a gasp, a murmur): each
   *  recording `copies` times, a little higher and lower, their first loud samples spread over `spread` seconds from
   *  `at` (together, not as one), across the stereo field ({ ids, at, spread, copies, gain, room, width }) */
  crowdVoices: async (M, c) => {
    const copies = c.copies ?? 2, o = M.ctx.createGain(); o.gain.value = dB(c.gain ?? 0) / Math.sqrt(c.ids.length * copies);
    if (c.lp) { const f = M.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = c.lp; f.Q.value = .707; o.connect(f).connect(M.stems.story); } else o.connect(M.stems.story); // (clip 5: `lp`, Hz: the feast far below)
    const rs = M.ctx.createGain(); rs.gain.value = c.room ?? .3; o.connect(rs).connect(M.K.fx.room);
    let first = Infinity, last = 0;
    for (const [i, id] of c.ids.entries()) for (let k = 0; k < copies; k++) {
      const buf = await M.load(AUDIO_DIR, id); if (!buf) continue;
      const rate = 2 ** ((k % 2 ? -1 : 1) * M.rr(.2, .6) / 12), src = M.ctx.createBufferSource(); src.buffer = buf; src.playbackRate.value = rate;
      // (round 01 fix, A-04) `times` and `pans`, one for each id: each voice on its own figure's beat and place
      const jit = M.rr(0, c.spread ?? .1), t = Math.max(0, (c.times?.[i] ?? c.at + jit) - onsetOf(buf) / rate);
      const p = M.ctx.createStereoPanner(), wob = M.rr(-.08, .08); p.pan.value = clamp(c.pans?.[i] ?? ((i * copies + k + .5) / (c.ids.length * copies) * 2 - 1) * (c.width ?? .7) + wob, -1, 1);
      const g = M.ctx.createGain(); g.gain.value = M.rr(.65, 1); src.connect(g).connect(p).connect(o); src.start(t); if (c.to != null) src.stop(c.to); // (clip 5: `to`, a cut at the clip's end: the laughter goes on in the next clip)
      first = Math.min(first, t); last = Math.max(last, Math.min(c.to ?? Infinity, t + buf.duration / rate));
    }
    M.cues.push({ from: +first.toFixed(3), to: +last.toFixed(3), what: c.what });
  },


  // ---- music (does not count): epicSound's orchestra
  /** chords for strings, with horns over some: { chords: [[t, len, notes, horns?]], gain, bright } */
  strings: (M, c) => {
    const K = M.K.music, g = dB(c.gain ?? 0);
    for (const [t, len, notes, horns] of c.chords) {
      K.strings(t, len, notes, { gain: .03 * g, a: c.attack ?? .9, r: c.release ?? 1.4, bright: c.bright ?? .9 });
      if (horns) K.horn(t + .3, Math.max(.5, len - .4), horns, { gain: .035 * g, a: .6, r: 1, bright: .8 });
      M.cues.push({ from: t, to: Math.min(M.dur, t + len + (c.release ?? 1.4)), what: notes.join(' ') + (horns ? ' + horns ' + horns.join(' ') : '') });
    }
  },
  /** low plucked strings and a hide drum (the stick and the slap, light in the low end): { plucks: [[t, note, len?]], drums: [t] } */
  pulse: (M, c) => {
    const K = M.K.music, g = dB(c.gain ?? 0);
    for (const [t, note, len = 1.2] of c.plucks ?? []) { K.pluck(t, note, { gain: .14 * g, len, bright: .45, body: .8 }); M.cues.push({ from: t, to: Math.min(M.dur, t + len), what: 'pluck ' + note }); }
    for (const t of c.drums ?? []) { K.warDrum(t, { gain: .16 * g, pitch: .9 }); M.cues.push({ from: t, to: t + .3, what: 'hide drum' }); }
  },
  // ---- clip 5 (2026-12-04): Pell's plucked theme and the feast's tune, played as notes
  /** a tune of plucked strings (a lute), a pipe and a hand drum, from a list of notes: { notes: [[t, 'pluck' | 'flute' | 'drum', note, len, dB?]], gain,
   *  bright (the pluck's), lp (Hz: everything through a low-pass, for a sound far off), from, to (a note that starts outside is left out; a note rings its `len`, cut only by the clip's end) }. A note's tail is clipped by the end of the clip (the music goes on in the next). */
  tune: (M, c) => {
    const K = M.K.music, g = dB(c.gain ?? 0), to = Math.min(c.to ?? M.dur, M.dur);
    const dest = dipNode(M, c.dips, M.stems.music); // (clip 5 fix round: `dips`, the music gives way under a small sound)
    let o; if (c.lp) { o = M.ctx.createBiquadFilter(); o.type = 'lowpass'; o.frequency.value = c.lp; o.Q.value = .6; o.connect(dest); } else if (c.dips?.length) o = dest;
    const opt = x => (o ? { out: o, ...x } : x);
    for (const [t, kind, note, len = 1, db = 0] of c.notes) {
      if (t < (c.from ?? 0) || t >= to) continue;
      const l = Math.min(len, M.dur - t), h = g * dB(db);
      if (kind === 'pluck') K.pluck(t, note, opt({ gain: .14 * h, len: l, bright: c.bright ?? .45, body: .8 }));
      else if (kind === 'flute') K.flute(t, note, l, opt({ gain: .06 * h }));
      else if (kind === 'drum') K.fieldDrum(t, opt({ gain: .2 * h }));
      M.cues.push({ from: +t.toFixed(3), to: +(t + l).toFixed(3), what: kind + ' ' + (note ?? '') });
    }
  },
};
