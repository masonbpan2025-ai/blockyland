// The Age of Broken Blocks, episode 1: the music trial (2026-12-03, EP/sound/clip01/MUSIC-TRIAL.md). Clip 1's
// soundtrack with its music replaced by a music model's piece, for the user to compare with the orchestra
// (epicSound.js). Only the music differs: the voices, the story sounds, the ambience, the levels and the ducking are
// clip 1's own. `soundtrack({ music: name })` in clip01.js; clip 1's own mix (no `music`) is not changed.
// The pieces: raw takes by clips/musicTakes.mjs (prompts in clips/musicPrompts.js), fitted to the picture by
// clips/musicFit.py (clips/musicFits.json: where each is cut) into public/cinema-broken-g4/music/clip01-<name>.wav
// (out of git), each at a loudness that gives the music stem the orchestra's own (the user: "current balance is good").

/** name -> the fitted piece (end: where its last sound dies, s) */
export const MUSIC_TRIAL = {
  'lyria-clip': { id: 'clip01-lyria-clip', end: 26.9, what: 'Google Lyria 3 Clip (a 30 s piece)' },
  'lyria-pro': { id: 'clip01-lyria-pro', end: 26.9, gain: 4.45, what: 'Google Lyria 3 Pro (a longer piece, its opening)' },
  'seed-audio': { id: 'clip01-seed-audio', end: 26.9, what: 'ByteDance Seed Audio 1.5' },
};

/** A clip's SOUND with its MUSIC cues replaced by one fitted piece. */
export function withMusic(sound, name) {
  const m = MUSIC_TRIAL[name]; if (!m) throw new Error(`no music trial ${name} (${Object.keys(MUSIC_TRIAL).join(', ')})`);
  return [...sound.filter(c => c.kind !== 'MUSIC'), { kind: 'MUSIC', recipe: 'musicTake', id: m.id, gain: m.gain ?? 0, end: m.end, what: m.what }];
}
