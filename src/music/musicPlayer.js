// Plays the game's music through Web Audio: a composed piece (composer.js) on a soft piano and pad in a large room,
// or one of the player's own music files.
//
// A piece is not scheduled all at once: `pump()` (called every frame) schedules only the notes of the next couple of
// seconds, so a three-minute piece never holds hundreds of live oscillators. Each piece has its own bus, so one can
// fade out while the next is already quietly starting.

/** How far ahead notes are scheduled, in seconds. */
export const LOOKAHEAD = 1.5;
/** The music's level under the game's master volume (sound effects stay on top). */
export const MUSIC_LEVEL = 0.55;

const midiToHz = midi => 440 * 2 ** ((midi - 69) / 12);

/** A piano-like tone: partials that fade faster the higher they are, a struck attack and a natural decay. */
const PIANO_PARTIALS = [[1, 1], [2, 0.38], [3, 0.16], [4.02, 0.07], [5.03, 0.03]];

/** A room for the music: a stereo impulse of decaying noise (made once per context). */
function makeRoom(ctx, seconds = 3.2) {
  const rate = ctx.sampleRate || 44100;
  const length = Math.floor(rate * seconds);
  const buffer = ctx.createBuffer(2, length, rate);
  let seed = 12345;
  const noise = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x3fffffff - 1; };
  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch);
    for (let i = 0; i < length; i++) data[i] = noise() * Math.pow(1 - i / length, 2.6);
  }
  return buffer;
}

export class MusicPlayer {
  /**
   * @param {() => { ctx: AudioContext, output: AudioNode } | null} getAudio the game's audio context and where music goes
   */
  constructor(getAudio) {
    this.getAudio = getAudio;
    this.current = null; // { kind, bus, start, end, piece?, next?, source?, nodes }
    this.fading = []; // buses fading out
    this.room = null;
    this.roomFor = null;
  }

  /** True while a piece or a track is sounding (a fading one no longer counts). */
  get playing() { return Boolean(this.current); }

  /** What is playing, for the pause menu: 'composed', 'file' or null. */
  get kind() { return this.current?.kind ?? null; }

  /** A fresh bus for one piece: dry and through the room, at the music level. */
  openBus(ctx, output, fadeIn = 0.05) {
    if (this.roomFor !== ctx) { this.room = makeRoom(ctx); this.roomFor = ctx; }
    const now = ctx.currentTime;
    const bus = ctx.createGain();
    bus.gain.setValueAtTime(0.0001, now);
    bus.gain.linearRampToValueAtTime(MUSIC_LEVEL, now + Math.max(0.02, fadeIn));
    const warmth = ctx.createBiquadFilter();
    warmth.type = 'lowpass';
    warmth.frequency.setValueAtTime(4200, now);
    const dry = ctx.createGain();
    dry.gain.setValueAtTime(0.72, now);
    const room = ctx.createConvolver();
    room.buffer = this.room;
    const wet = ctx.createGain();
    wet.gain.setValueAtTime(0.42, now);
    bus.connect(warmth);
    warmth.connect(dry); dry.connect(output);
    warmth.connect(room); room.connect(wet); wet.connect(output);
    return { bus, nodes: [bus, warmth, dry, room, wet] };
  }

  /** Start a composed piece now. */
  playPiece(piece) {
    const audio = this.getAudio();
    if (!audio?.ctx || !piece?.notes?.length) return false;
    this.stop(0.6);
    const { ctx, output } = audio;
    const { bus, nodes } = this.openBus(ctx, output);
    const start = ctx.currentTime + 0.1;
    this.current = { kind: 'composed', piece, bus, nodes, start, end: start + piece.duration, next: 0, ctx, sources: [] };
    this.pump();
    return true;
  }

  /** Start one of the player's own tracks (already decoded) now, faded in. */
  playBuffer(buffer, { title = '' } = {}) {
    const audio = this.getAudio();
    if (!audio?.ctx || !buffer) return false;
    this.stop(0.6);
    const { ctx, output } = audio;
    const { bus, nodes } = this.openBus(ctx, output, 2);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(bus);
    const start = ctx.currentTime + 0.05;
    source.start(start);
    const entry = { kind: 'file', title, bus, nodes, start, end: start + (buffer.duration || 0), ctx, sources: [source] };
    source.onended = () => { if (this.current === entry) this.finish(); };
    this.current = entry;
    return true;
  }

  /** Schedule the notes that fall within the lookahead; end the piece when it is over. Call every frame. */
  pump() {
    const cur = this.current;
    const now = cur?.ctx?.currentTime;
    this.fading = this.fading.filter(f => {
      if (f.ctx.currentTime < f.until) return true;
      for (const n of f.nodes) n.disconnect?.();
      return false;
    });
    if (!cur) return;
    if (cur.kind === 'file') {
      if (cur.end > cur.start && now >= cur.end + 0.5) this.finish();
      return;
    }
    const notes = cur.piece.notes;
    while (cur.next < notes.length && cur.start + notes[cur.next].t < now + LOOKAHEAD) {
      this.scheduleNote(cur, notes[cur.next]);
      cur.next++;
    }
    // the oscillators that have finished are let go
    cur.sources = cur.sources.filter(s => s.stopAt > now);
    if (now >= cur.end) this.finish();
  }

  /** One note on the piece's bus, at its time. */
  scheduleNote(cur, note) {
    const { ctx } = cur;
    const at = Math.max(ctx.currentTime, cur.start + note.t);
    const env = ctx.createGain();
    env.connect(cur.bus);
    const hz = midiToHz(note.midi);
    if (note.voice === 'pad') {
      // a soft pad: two slightly detuned triangles, slow in and out
      const peak = 0.09 * note.vel / 0.16;
      env.gain.setValueAtTime(0.0001, at);
      env.gain.linearRampToValueAtTime(peak, at + Math.min(1.6, note.dur * 0.35));
      env.gain.setValueAtTime(peak, at + note.dur * 0.7);
      env.gain.linearRampToValueAtTime(0.0001, at + note.dur + 1.5);
      for (const cents of [-6, 6]) {
        const osc = ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(hz, at);
        osc.detune?.setValueAtTime(cents, at);
        osc.connect(env);
        osc.start(at);
        osc.stopAt = at + note.dur + 1.6;
        osc.stop(osc.stopAt);
        cur.sources.push(osc);
      }
      return;
    }
    // the piano: struck, then dying away (low notes ring longer), let go at the note's end
    const ring = Math.min(4.5, Math.max(1.1, 2.6 + (60 - note.midi) * 0.06));
    const peak = 0.22 * note.vel;
    env.gain.setValueAtTime(0.0001, at);
    env.gain.linearRampToValueAtTime(peak, at + 0.006);
    env.gain.setTargetAtTime(peak * 0.0008, at + 0.006, ring / 3);
    const release = at + note.dur;
    env.gain.setTargetAtTime(0.0001, release, 0.12);
    const stopAt = release + 0.6;
    for (const [ratio, level] of PIANO_PARTIALS) {
      if (hz * ratio > 9000) continue;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(hz * ratio, at);
      const partial = ctx.createGain();
      // higher partials fade sooner: that is what makes it sound struck rather than played on an organ
      partial.gain.setValueAtTime(level, at);
      partial.gain.setTargetAtTime(level * 0.05, at, ring / (2 + ratio * 2));
      osc.connect(partial);
      partial.connect(env);
      osc.start(at);
      osc.stopAt = stopAt;
      osc.stop(stopAt);
      cur.sources.push(osc);
    }
  }

  /** The current piece is over. */
  finish() {
    const cur = this.current;
    if (!cur) return;
    this.current = null;
    this.fading.push({ ctx: cur.ctx, until: cur.ctx.currentTime + 4, nodes: cur.nodes });
  }

  /** Fade out what is playing over `fade` seconds and stop it. */
  stop(fade = 2) {
    const cur = this.current;
    if (!cur) return;
    this.current = null;
    const now = cur.ctx.currentTime;
    const until = now + Math.max(0.05, fade);
    cur.bus.gain.cancelScheduledValues?.(now);
    cur.bus.gain.setValueAtTime(cur.bus.gain.value ?? MUSIC_LEVEL, now);
    cur.bus.gain.linearRampToValueAtTime(0.0001, until);
    for (const s of cur.sources) { try { s.stop(until + 0.05); } catch { /* already stopped */ } }
    if (cur.kind === 'file') for (const s of cur.sources) s.onended = null;
    this.fading.push({ ctx: cur.ctx, until: until + 0.2, nodes: cur.nodes });
  }
}
