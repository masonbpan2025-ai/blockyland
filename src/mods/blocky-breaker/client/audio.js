// Blocky Breaker's sounds, made with the Web Audio API: no sound files. The context is made on the first press, as
// browsers require, and closed on dispose.

export function createBreakerAudio({ volume = 0.7, muted = false } = {}) {
  let ctx = null, master = null, noise = null, silent = muted === true, level = volume;
  const last = new Map();

  function apply() { if (master) master.gain.setTargetAtTime(silent ? 0 : level * 0.7, ctx.currentTime, 0.015); }

  function unlock() {
    if (!ctx) {
      const AudioContext = globalThis.AudioContext ?? globalThis.webkitAudioContext;
      if (!AudioContext) return;
      try { ctx = new AudioContext(); } catch { return; }
      master = ctx.createGain();
      master.gain.value = 0;
      // Many blocks can break at once; the compressor keeps that from clipping.
      master.connect(ctx.createDynamicsCompressor()).connect(ctx.destination);
      noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.8), ctx.sampleRate);
      const data = noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      apply();
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  }

  /** Whether `name` may sound now: not muted, and not a moment after the last one. */
  function may(name, gap = 0.03) {
    if (!ctx || ctx.state === 'closed' || silent || ctx.currentTime - (last.get(name) ?? -1) < gap) return false;
    last.set(name, ctx.currentTime);
    return true;
  }

  function tone(from, to, duration, gain, { type = 'square', delay = 0 } = {}) {
    const t = ctx.currentTime + delay, osc = ctx.createOscillator(), amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + duration);
    amp.gain.setValueAtTime(0.0001, t);
    amp.gain.exponentialRampToValueAtTime(gain, t + 0.005);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(amp).connect(master);
    osc.start(t);
    osc.stop(t + duration + 0.02);
  }

  function hiss(duration, gain, frequency, { type = 'bandpass', delay = 0 } = {}) {
    const t = ctx.currentTime + delay, source = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), amp = ctx.createGain();
    source.buffer = noise;
    filter.type = type;
    filter.frequency.value = frequency;
    amp.gain.setValueAtTime(gain, t);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    source.connect(filter).connect(amp).connect(master);
    source.start(t, Math.random() * 0.1);
    source.stop(t + duration + 0.02);
  }

  const chime = (notes, gap = 0.08) => notes.forEach((f, i) => tone(f, f, 0.17, 0.07, { delay: i * gap }));
  /** Up a five-note scale as the combo grows. */
  const SCALE = [0, 2, 4, 7, 9];
  const note = step => 330 * 2 ** ((SCALE[step % 5] + 12 * Math.floor(step / 5)) / 12);

  const SOUNDS = {
    launch: () => tone(300, 720, 0.16, 0.08),
    paddle: () => { tone(210, 260, 0.08, 0.13, { type: 'triangle' }); hiss(0.04, 0.12, 900); },
    wall: () => tone(480, 440, 0.03, 0.03),
    hit: () => { hiss(0.06, 0.28, 1400); tone(190, 150, 0.06, 0.06); },
    clang: () => tone(1500, 1250, 0.12, 0.04, { type: 'triangle' }),
    break: event => {
      hiss(0.09, 0.32, event.kind.startsWith('glass') ? 5200 : 1900);
      const f = note(Math.min(14, event.combo ?? 0));
      tone(f, f * 1.01, 0.1, 0.06);
    },
    explode: () => { hiss(0.5, 0.8, 420, { type: 'lowpass' }); tone(120, 35, 0.4, 0.3, { type: 'sine' }); },
    bolt: () => { hiss(0.18, 0.4, 3600); tone(1600, 120, 0.16, 0.06, { type: 'sawtooth' }); },
    power: () => chime([523, 659, 880], 0.055),
    throw: () => tone(260, 90, 0.28, 0.08, { type: 'sawtooth' }),
    stun: () => { hiss(0.3, 0.5, 300, { type: 'lowpass' }); tone(180, 60, 0.35, 0.15); },
    roar: () => { tone(95, 45, 1.1, 0.25, { type: 'sawtooth' }); hiss(0.8, 0.4, 260, { type: 'lowpass' }); },
    lost: () => tone(420, 90, 0.5, 0.1),
    over: () => [392, 330, 262, 196].forEach((f, i) => tone(f, f * 0.98, 0.26, 0.09, { delay: 0.3 + i * 0.2 })),
    cleared: () => chime([523, 659, 784, 1047]),
    won: () => { hiss(0.8, 0.8, 380, { type: 'lowpass' }); chime([523, 659, 784, 1047, 784, 1047, 1319], 0.12); },
    click: () => tone(900, 1300, 0.05, 0.06, { type: 'sine' }),
  };

  return {
    unlock,
    /** Play the sound of a game event, if it has one. */
    play(event) { if (Object.hasOwn(SOUNDS, event.type) && may(event.type)) SOUNDS[event.type](event); },
    setMuted(on) { silent = on === true; apply(); return silent; },
    setVolume(value) { level = value; apply(); return level; },
    get muted() { return silent; },
    dispose() { if (ctx && ctx.state !== 'closed') ctx.close().catch(() => {}); ctx = master = null; silent = true; },
  };
}
