// Blocky Tanks' sounds, made with Web Audio (no files): shots, hits, shapes breaking, explosions, a level-up chime
// and interface clicks. Shots and hits are rate-limited, so a field of twenty tanks firing stays a texture rather
// than a roar. Nothing plays until the first click or key (the browser's autoplay rule).

export function createTankAudio({ volume = 0.6, muted = false } = {}) {
  let ctx = null, master = null, noiseBuffer = null;
  let level = volume, isMuted = muted;
  const last = { shot: 0, far: 0, hit: 0, pop: 0, wall: 0 };

  function unlock() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      ctx = new AudioCtx();
      master = ctx.createGain();
      master.gain.value = isMuted ? 0 : level * 0.55;
      master.connect(ctx.destination);
      noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 0.6, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  }
  const ready = () => ctx && ctx.state === 'running' && !isMuted;

  function tone(freq, duration, { type = 'sine', gain = 0.2, to = null, delay = 0 } = {}) {
    const t = ctx.currentTime + delay, osc = ctx.createOscillator(), amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (to) osc.frequency.exponentialRampToValueAtTime(to, t + duration);
    amp.gain.setValueAtTime(0.0001, t);
    amp.gain.exponentialRampToValueAtTime(gain, t + 0.005);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(amp).connect(master);
    osc.start(t);
    osc.stop(t + duration + 0.02);
  }

  function noise(duration, { gain = 0.2, freq = 1200, q = 0.8, type = 'lowpass', delay = 0 } = {}) {
    const t = ctx.currentTime + delay, src = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), amp = ctx.createGain();
    src.buffer = noiseBuffer;
    filter.type = type; filter.frequency.value = freq; filter.Q.value = q;
    amp.gain.setValueAtTime(gain, t);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    src.connect(filter).connect(amp).connect(master);
    src.start(t);
    src.stop(t + duration + 0.02);
  }

  function gate(key, gap) {
    const now = performance.now();
    if (now - last[key] < gap) return false;
    last[key] = now;
    return true;
  }

  return {
    unlock,
    /** A shot; `near` is 1 for the player's own and less for others by distance. */
    shoot(near = 1, big = false) {
      if (!ready() || near <= 0.05) return;
      if (!gate(near >= 1 ? 'shot' : 'far', near >= 1 ? 45 : 90)) return;
      const g = near * (big ? 0.32 : 0.16);
      noise(big ? 0.22 : 0.07, { gain: g, freq: big ? 700 : 1800 });
      tone(big ? 140 : 230, big ? 0.22 : 0.07, { type: 'triangle', gain: g * 0.9, to: big ? 50 : 110 });
    },
    hit(near = 1) {
      if (!ready() || near <= 0.05 || !gate('hit', 40)) return;
      tone(820, 0.05, { type: 'square', gain: 0.045 * near, to: 420 });
    },
    hurt() { if (ready()) { tone(160, 0.12, { type: 'sawtooth', gain: 0.12, to: 70 }); noise(0.1, { gain: 0.1, freq: 500 }); } },
    wall(near = 1) { if (ready() && near > 0.2 && gate('wall', 70)) noise(0.04, { gain: 0.05 * near, freq: 2400, type: 'bandpass', q: 2 }); },
    pop(kind = 'square', near = 1) {
      if (!ready() || near <= 0.05 || !gate('pop', 35)) return;
      const base = kind === 'pentagon' ? 300 : kind === 'triangle' ? 440 : 560;
      tone(base, 0.12, { type: 'triangle', gain: 0.14 * near, to: base * 1.8 });
      noise(0.09, { gain: 0.08 * near, freq: 3000, type: 'highpass' });
    },
    boom(near = 1) {
      if (!ready() || near <= 0.05) return;
      noise(0.55, { gain: 0.35 * near, freq: 520 });
      tone(110, 0.45, { type: 'sine', gain: 0.3 * near, to: 38 });
    },
    levelUp() { if (ready()) [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.16, { type: 'triangle', gain: 0.12, delay: i * 0.07 })); },
    upgrade() { if (ready()) [392, 523, 659, 784, 988].forEach((f, i) => tone(f, 0.2, { type: 'square', gain: 0.06, delay: i * 0.06 })); },
    stat() { if (ready()) tone(660, 0.07, { type: 'triangle', gain: 0.1, to: 990 }); },
    dash() { if (ready()) noise(0.3, { gain: 0.16, freq: 900, type: 'bandpass', q: 1.2 }); },
    click() { if (ready()) tone(520, 0.05, { type: 'triangle', gain: 0.08 }); },
    chat() { if (ready()) tone(880, 0.06, { type: 'sine', gain: 0.05, to: 1100 }); },
    setVolume(value) { level = Math.max(0, Math.min(1, value)); if (master) master.gain.value = isMuted ? 0 : level * 0.55; return level; },
    setMuted(value) { isMuted = Boolean(value); if (master) master.gain.value = isMuted ? 0 : level * 0.55; return isMuted; },
    get muted() { return isMuted; },
    dispose() { ctx?.close?.().catch(() => {}); ctx = null; },
  };
}
