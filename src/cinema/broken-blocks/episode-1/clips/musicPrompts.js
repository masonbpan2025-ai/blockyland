// The Age of Broken Blocks, episode 1: clip 1's music asked of music models (the music trial of 2026-12-03,
// EP/sound/clip01/MUSIC-TRIAL.md). Each prompt is written from clip 1's plan §6.7 and the cue table in SOUND.md: the
// main theme (horns over strings, D minor), the lifts at the chapter card (13.3-15.35 s) and under the realms
// (19.2-21.75 s), strings alone at Qin (21.67 s), low plucks and a hide drum under the Legion (25.3 s), the end on the
// raise (26.38 s). They describe the music only: no composer, no film, no artist. Only the prompt is sent.

const STRUCTURE = `[0:00 - 0:13] Main theme. Warm, legato string section on slow D minor chords (D minor, B-flat major, F major, C major). From 0:04 two French horns play a broad, noble, ancient-sounding melody over the strings. Quiet and restrained: it sits under a narrator's voice.
[0:13 - 0:15] Swell: the horns rise to a held C major chord and the strings open up, full and warm.
[0:15 - 0:19] Back down: quiet sustained strings in D minor under the narrator.
[0:19 - 0:22] Second swell: horns and strings broad on a B-flat major chord, then they let go.
[0:22 - 0:25] Darker and still: strings alone, low, on A minor. Ominous. No horns.
[0:25 - 0:26] Low pizzicato strings and one deep hand-beaten hide drum, two beats, tension rising.
[0:26] One last low pizzicato note and drum hit together, then silence to the end.`;

const PALETTE = 'Instrumental only: no vocals, no choir, no synthesizers, no electronic sounds, no risers, no sound effects. Real orchestral instruments only: a string section, two French horns, low pizzicato strings and one deep hide drum.';

export const MUSIC_PROMPTS = {
  // Lyria 3 Clip: always 30 s; timestamps in the prompt (Google's music-generation guide)
  lyriaClip: `${PALETTE}
Orchestral underscore for the opening narration of an ancient fantasy chronicle: a slow flight over a walled holy city of towers at dawn, a map of five kingdoms, then a volcanic land where a warlord's army raises its crossbows. D minor, slow and broad, about 64 BPM, 4/4. 30 seconds.
${STRUCTURE}`,
  // Lyria 3 Pro: a longer piece; the first 30 s as clip 1 needs, then the same theme for the scenes after it, to see
  // whether one long piece can be cut into several clips
  lyriaPro: `${PALETTE}
Orchestral underscore for the opening of an ancient fantasy chronicle, about 1 minute 30 seconds long, one continuous piece built on one theme. D minor, slow and broad, about 64 BPM, 4/4.
${STRUCTURE}
[0:28 - 0:58] The main theme returns, varied and gentle: strings and one horn, for a misty marsh kingdom, then a harbour kingdom by the sea.
[0:58 - 1:30] The theme turns martial: low strings driving in steady eighth notes, horns stating the theme strongly, the hide drum on every beat, building to a final held D minor chord.`,
  // Seed Audio 1.5: a plain description works (longer "only ... no ..." prompts failed with 500 for effects); timestamps
  seedAudio: `Slow orchestral background music, 30 seconds, instrumental, no voice. D minor, about 64 BPM. ${STRUCTURE.replace(/\n/g, ' ')}`,
};
