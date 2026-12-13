// Blocky Snake's sounds, synthesised with the Web Audio API: no sound files (the game loads none either; see
// src/audio.js). The context is made on the first press or click, as browsers require, and closed on dispose.

export function createSnakeAudio({ volume = 0.7, muted = false } = {}) {
  let ctx = null, master = null, noise = null;
  let level = clamp(volume), silent = Boolean(muted);

  function clamp(v) { return Math.max(0, Math.min(1, Number.isFinite(v) ? v : 0.7)); }
  function apply() { if (master) master.gain.setTargetAtTime(silent ? 0 : level * 0.8, ctx.currentTime, 0.015); }

  /** Make (or wake) the context. Call from a user gesture. */
  function unlock() {
    if (!ctx) {
      const AudioContext = globalThis.AudioContext ?? globalThis.webkitAudioContext;
      if (!AudioContext) return null;
      try { ctx = new AudioContext(); } catch { return null; }
      master = ctx.createGain();
      master.gain.value = 0;
      master.connect(ctx.destination);
      const length = Math.floor(ctx.sampleRate * 0.4);
      noise = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = noise.getChannelData(0);
      for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
      apply();
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  const ready = () => ctx && ctx.state !== 'closed' && !silent;

  function tone({ type = 'square', from, to = from, duration = 0.1, gain = 0.1, delay = 0, attack = 0.004 }) {
    if (!ready()) return;
    const t = ctx.currentTime + delay, osc = ctx.createOscillator(), amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, t);
    if (to !== from) osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + duration);
    amp.gain.setValueAtTime(0.0001, t);
    amp.gain.exponentialRampToValueAtTime(gain, t + attack);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(amp).connect(master);
    osc.start(t);
    osc.stop(t + duration + 0.02);
  }

  function hiss({ duration = 0.08, gain = 0.3, frequency = 2400, q = 1.2, delay = 0, type = 'bandpass' }) {
    if (!ready()) return;
    const t = ctx.currentTime + delay, source = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), amp = ctx.createGain();
    source.buffer = noise;
    filter.type = type; filter.frequency.value = frequency; filter.Q.value = q;
    amp.gain.setValueAtTime(gain, t);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    source.connect(filter).connect(amp).connect(master);
    source.start(t, Math.random() * 0.2);
    source.stop(t + duration + 0.02);
  }

  return {
    unlock,
    /** A soft tick when the snake turns. */
    turn() { tone({ type: 'square', from: 540, to: 620, duration: 0.035, gain: 0.035 }); },
    /** A crunch: two bursts of filtered noise and a bright blip. */
    eat() {
      hiss({ duration: 0.07, gain: 0.45, frequency: 2300, q: 0.9 });
      hiss({ duration: 0.06, gain: 0.3, frequency: 3600, q: 1.4, delay: 0.045 });
      hiss({ duration: 0.05, gain: 0.22, frequency: 1700, q: 1.1, delay: 0.085 });
      tone({ type: 'triangle', from: 660, to: 1180, duration: 0.09, gain: 0.07, delay: 0.01 });
    },
    /** Falling tones and a thump. */
    gameOver() {
      tone({ type: 'square', from: 440, to: 110, duration: 0.5, gain: 0.08 });
      tone({ type: 'triangle', from: 220, to: 55, duration: 0.7, gain: 0.14, delay: 0.05 });
      hiss({ duration: 0.25, gain: 0.25, frequency: 180, q: 0.7, type: 'lowpass' });
    },
    /** A short click for buttons. */
    click() { tone({ type: 'sine', from: 900, to: 1300, duration: 0.05, gain: 0.07 }); },
    /** An arpeggio for filling the board. */
    win() { [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tone({ type: 'square', from: f, duration: 0.16, gain: 0.06, delay: i * 0.09 })); },
    setMuted(on) { silent = Boolean(on); apply(); return silent; },
    toggleMuted() { silent = !silent; apply(); return silent; },
    setVolume(v) { level = clamp(v); apply(); return level; },
    get muted() { return silent; },
    get volume() { return level; },
    dispose() { if (ctx && ctx.state !== 'closed') ctx.close().catch(() => {}); ctx = null; master = null; },
  };
}
