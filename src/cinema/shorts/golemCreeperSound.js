// Synthesized 48 kHz stereo soundtrack for "Why Iron Golems Never Help Creepers".
// Iconic silence -> rising Creeper fuse hiss -> sub-bass detonation -> falling voxel rubble synced to BRK.house.events.
import { DURATION, BLAST, TIMING, shotBy } from './golemCreeperStory.js';
import { createEpicSound } from '../epicSound.js';

export async function soundtrackOf({ BRK, play }) {
  const SR = 48000;
  const ctx = new OfflineAudioContext(2, Math.ceil(SR * DURATION), SR);
  const master = ctx.createGain(), bed = ctx.createGain(), glue = ctx.createDynamicsCompressor(), limiter = ctx.createDynamicsCompressor(), out = ctx.createGain();
  master.gain.value = 2.4;
  glue.threshold.value = -16; glue.ratio.value = 3; glue.attack.value = 0.005; glue.release.value = 0.18; glue.knee.value = 8;
  limiter.threshold.value = -3.5; limiter.ratio.value = 20; limiter.attack.value = 0.001; limiter.release.value = 0.08; limiter.knee.value = 0;
  out.gain.value = 0.72;
  master.connect(bed).connect(glue).connect(limiter).connect(out).connect(ctx.destination);

  // Drop warm bed into near silence for the Poppy nod & pre-boom micro-beat.
  bed.gain.setValueAtTime(1, 0);
  bed.gain.setValueAtTime(1, BLAST.silenceAt - 0.15);
  bed.gain.exponentialRampToValueAtTime(0.08, BLAST.silenceAt + 0.18);
  bed.gain.setValueAtTime(0.08, BLAST.fuseStart);
  bed.gain.linearRampToValueAtTime(0.3, BLAST.boomSilence - 0.05);
  bed.gain.exponentialRampToValueAtTime(0.03, BLAST.boomSilence + 0.06);
  bed.gain.setValueAtTime(1.0, BLAST.t - 0.005);
  bed.gain.setValueAtTime(1.0, DURATION);

  const E = createEpicSound(ctx, { seed: 404, master }), rr = E.rr;

  // Soft village breeze throughout
  E.wind(0, DURATION, { gain: 0.08 });

  // Warm marimba/plucked notes for the rescue & Poppy (false warmth!)
  const chime = (t, f, dur = 0.65, g = 0.16, to = master) => {
    const o = ctx.createOscillator(), o2 = ctx.createOscillator(), a = ctx.createGain();
    o.type = 'triangle'; o.frequency.value = f;
    o2.type = 'sine'; o2.frequency.value = f * 2;
    const g2 = ctx.createGain(); g2.gain.value = 0.25;
    a.gain.setValueAtTime(0, t);
    a.gain.linearRampToValueAtTime(g, t + 0.012);
    a.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(a); o2.connect(g2).connect(a); a.connect(to);
    o.start(t); o2.start(t); o.stop(t + dur + 0.05); o2.stop(t + dur + 0.05);
  };
  // Gentle curious chord opening + warm progression as Golem offers Poppy
  [[0.08, 392], [0.45, 493.88], [0.95, 587.33], [2.75, 261.63], [3.6, 329.63], [4.5, 392], [5.7, 349.23], [6.5, 440], [7.9, 523.25], [8.12, 659.25], [8.34, 783.99]].forEach(([t, f]) => chime(t, f, 0.72, 0.12));

  // Heavy Iron Golem metallic footsteps (low thud + subtle iron clank)
  const golemStep = (t, p = -0.1, g = 0.55) => {
    E.noise(t, 0.04, { f0: 140, type: 'bandpass', q: 1.0, gain: g, a: 0.003, r: 0.18, pink: true, p });
    E.noise(t, 0.025, { f0: 620, type: 'bandpass', q: 5.5, gain: g * 0.25, a: 0.002, r: 0.1, p });
  };
  for (const t of play.steps) golemStep(t, rr(-0.2, 0.1), 0.65);
  golemStep(6.05, 0.0, 0.45);
  golemStep(11.75, -0.1, 0.85); // sudden shield lunge

  // Soft dirt scuff lifting Creeper #1 out and setting down
  E.noise(4.2, 0.45, { f0: 420, f1: 280, type: 'bandpass', q: 0.9, gain: 0.22, a: 0.08, r: 0.25, pink: true });
  E.noise(TIMING.setDown, 0.1, { f0: 260, type: 'bandpass', q: 1.2, gain: 0.25, a: 0.004, r: 0.08, pink: true });

  // ICONIC CREEPER FUSE HISS (bypass bed ducking so it punches straight out of dead silence!)
  {
    const t0 = BLAST.fuseStart, len = BLAST.boomSilence - t0;
    const nBuf = ctx.createBuffer(1, Math.ceil(SR * len), SR), d = nBuf.getChannelData(0);
    let seed = 12345;
    for (let i = 0; i < d.length; i++) { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; d[i] = (seed / 2147483648) - 1; }
    const src = ctx.createBufferSource(); src.buffer = nBuf;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.4;
    bp.frequency.setValueAtTime(1750, t0);
    bp.frequency.exponentialRampToValueAtTime(4800, BLAST.boomSilence);
    const hg = ctx.createGain();
    hg.gain.setValueAtTime(0.001, t0);
    hg.gain.exponentialRampToValueAtTime(0.95, BLAST.boomSilence - 0.05);
    hg.gain.linearRampToValueAtTime(0.0, BLAST.boomSilence);
    src.connect(bp).connect(hg).connect(glue);
    src.start(t0); src.stop(BLAST.boomSilence + 0.02);

    // Rising tense low pulse ticks synced to white flash
    for (let i = 0; i < 8; i++) {
      const k = i / 8, tt = t0 + len * (1 - Math.pow(1 - k, 1.45));
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(110 + k * 90, tt);
      g.gain.setValueAtTime(0, tt); g.gain.linearRampToValueAtTime(0.22 + k * 0.28, tt + 0.005); g.gain.exponentialRampToValueAtTime(0.001, tt + 0.08);
      o.connect(g).connect(glue); o.start(tt); o.stop(tt + 0.09);
    }
  }

  // MASSIVE DETONATION + REAL VOXEL DEBRIS IMPACTS (t = 12.0 s)
  const knock = (t, { f = 320, q = 2.4, len = 0.08, gain = 0.3, p = 0 } = {}) =>
    E.noise(t, 0.004, { f0: f * rr(0.9, 1.1), type: 'bandpass', q, gain, a: 0.001, r: len, p, pink: true });
  E.explosionBass?.(BLAST.t, { gain: 1.05 });
  E.ramHit(BLAST.t, { gain: 1.35, p: 0 });
  E.noise(BLAST.t, 0.14, { f0: 1800, f1: 280, type: 'bandpass', q: 0.55, gain: 1.15, a: 0.002, r: 0.55, pink: true });
  E.noise(BLAST.t + 0.02, 0.45, { f0: 260, type: 'lowpass', q: 0.7, gain: 1.25, a: 0.004, r: 1.2, pink: true });
  for (let i = 0; i < 32; i++) {
    const dt = 0.04 + 1.4 * E.rnd() ** 1.5;
    knock(BLAST.t + dt, { f: rr(220, 920), q: rr(1.5, 3.2), len: rr(0.03, 0.1), gain: 0.38 * (1 - dt / 1.8), p: rr(-0.6, 0.6) });
  }
  // Sync heavy rubble landings directly from breakWall physics events!
  if (BRK?.house?.events) {
    const ev = [...BRK.house.events].sort((a, b) => b.mass * b.speed - a.mass * a.speed).slice(0, 50);
    for (const e of ev) {
      if (e.t > 16.8) continue;
      const w = Math.min(1, Math.cbrt(e.mass) / 2.6) * Math.min(1, e.speed / 12);
      knock(e.t, { f: 650 - 380 * w + rr(-50, 50), q: 1.8, len: 0.05 + 0.1 * w, gain: 0.42 * (0.15 + w), p: rr(-0.45, 0.45) });
    }
  }

  // Awkward quiet Villager baby "hmm?" squeak right as he peeks behind the Golem's leg
  const babyHmm = (t, f0 = 330, f1 = 385, len = 0.18, g = 0.45) => {
    const o = ctx.createOscillator(), bp = ctx.createBiquadFilter(), a = ctx.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(f0, t);
    o.frequency.linearRampToValueAtTime(f1, t + len * 0.6);
    o.frequency.linearRampToValueAtTime(f0 * 0.92, t + len);
    bp.type = 'bandpass'; bp.frequency.value = 1150; bp.Q.value = 3.2;
    a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + 0.02); a.gain.setValueAtTime(g, t + len * 0.65); a.gain.exponentialRampToValueAtTime(0.001, t + len + 0.04);
    o.connect(bp).connect(a).connect(limiter);
    o.start(t); o.stop(t + len + 0.05);
  };
  babyHmm(TIMING.babyPeek + 0.15, 340, 410, 0.19, 0.36);

  // Comical falling whistle + soft thud as Creeper #2 slips right back into the pit!
  {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(980, TIMING.dropStart);
    o.frequency.exponentialRampToValueAtTime(210, TIMING.dropLand);
    g.gain.setValueAtTime(0, TIMING.dropStart);
    g.gain.linearRampToValueAtTime(0.18, TIMING.dropStart + 0.04);
    g.gain.exponentialRampToValueAtTime(0.001, TIMING.dropLand + 0.02);
    o.connect(g).connect(limiter);
    o.start(TIMING.dropStart); o.stop(TIMING.dropLand + 0.03);
    knock(TIMING.dropLand, { f: 190, q: 2.0, len: 0.14, gain: 0.72 });
  }
  // Tiny cheeky repeat-hiss hint on final 0.25 s right before hard loop cut
  E.noise(20.68, 0.28, { f0: 2100, f1: 3100, type: 'bandpass', q: 1.8, gain: 0.3, a: 0.04, r: 0.04 });

  return { buffer: await ctx.startRendering(), report: { duration: DURATION, blast: BLAST.t } };
}
