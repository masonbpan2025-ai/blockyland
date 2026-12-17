// When the game's music plays, as Minecraft's does: not all the time, but a piece now and then, with quiet between.
//
// The first piece starts a few seconds after the player enters a world, so the music is heard on arrival. After a
// piece ends the director waits a while before the next. A change of dimension fades the piece out and the place's
// own music follows; leaving the world, or switching music off, fades it out and starts nothing.
//
// Pure: it is handed the time that passed and what the game is doing, and answers with what to do. gameMusic.js
// carries the answers out.

export const MUSIC_TIMING = Object.freeze({
  /** Seconds from entering a world to the first piece. */
  firstDelay: [3, 8],
  /** Seconds of quiet between one piece and the next. */
  gap: [60, 180],
  /** Seconds after a change of dimension before the new place's music. */
  moodChangeDelay: [5, 9],
  /** Seconds a piece takes to fade out. */
  fadeOnMoodChange: 4,
  fadeOnLeave: 3,
  fadeOnSwitchOff: 1.5,
});

/** The music for where the player is: the Nether and the End have their own, creative a lighter Overworld. */
export function moodFor({ dimension, gamemode } = {}) {
  if (dimension === 'nether') return 'nether';
  if (dimension === 'end' || dimension === 'the_end') return 'end';
  if (gamemode === 'creative') return 'creative';
  return 'overworld';
}

export class MusicDirector {
  constructor({ random = Math.random, timing = MUSIC_TIMING } = {}) {
    this.random = random;
    this.timing = { ...MUSIC_TIMING, ...timing };
    this.countdown = null; // seconds to the next piece, or null when none is planned
    this.started = false; // a piece has been asked for and has not yet ended
    this.mood = null; // the mood of the piece that is playing
    this.bag = []; // the player's own tracks still to play before any repeats
    this.lastTrack = null;
  }

  between([lo, hi]) { return lo + this.random() * (hi - lo); }

  /** The next of the player's own tracks: each once, in a shuffled order, before any is played again. */
  nextTrack(count) {
    if (this.bag.length === 0 || this.bag.some(i => i >= count)) {
      this.bag = Array.from({ length: count }, (_, i) => i);
      for (let i = this.bag.length - 1; i > 0; i--) {
        const j = Math.floor(this.random() * (i + 1));
        [this.bag[i], this.bag[j]] = [this.bag[j], this.bag[i]];
      }
      // a new round never starts with the track the last round ended on
      if (count > 1 && this.bag[0] === this.lastTrack) this.bag.push(this.bag.shift());
    }
    this.lastTrack = this.bag.shift();
    return this.lastTrack;
  }

  /** What is playing was stopped from outside (new music picked): the next piece comes as soon as on arrival. */
  restartSoon() {
    this.started = false;
    this.mood = null;
    this.bag = [];
    this.countdown = this.between(this.timing.firstDelay);
  }

  /**
   * @param {number} dt seconds since the last call
   * @param {{ inWorld: boolean, enabled: boolean, mood: string, playing: boolean, ownTracks?: number }} state
   *   inWorld: a world is open and its simulation runs; playing: the player is sounding a piece now
   * @returns {Array<{ type: 'play', mood: string, seed?: number, track?: number } | { type: 'stop', fade: number }>}
   */
  update(dt, { inWorld, enabled, mood, playing, ownTracks = 0 }) {
    const actions = [];
    if (!enabled || !inWorld) {
      if (playing) actions.push({ type: 'stop', fade: enabled ? this.timing.fadeOnLeave : this.timing.fadeOnSwitchOff });
      // the next time the player is in a world with music on, the first piece comes soon again
      this.countdown = null;
      this.started = false;
      this.mood = null;
      return actions;
    }

    if (playing) {
      if (this.started && this.mood && mood !== this.mood) {
        actions.push({ type: 'stop', fade: this.timing.fadeOnMoodChange });
        this.started = false;
        this.mood = null;
        this.countdown = this.between(this.timing.moodChangeDelay);
      }
      return actions;
    }

    if (this.started) {
      // the piece that was asked for has ended: quiet for a while
      this.started = false;
      this.mood = null;
      this.countdown = this.between(this.timing.gap);
    }
    if (this.countdown === null) this.countdown = this.between(this.timing.firstDelay);

    this.countdown -= Math.max(0, Number(dt) || 0);
    if (this.countdown > 0) return actions;

    this.countdown = null;
    this.started = true;
    this.mood = mood;
    if (ownTracks > 0) actions.push({ type: 'play', mood, track: this.nextTrack(ownTracks) });
    else actions.push({ type: 'play', mood, seed: Math.floor(this.random() * 2 ** 31) });
    return actions;
  }
}
