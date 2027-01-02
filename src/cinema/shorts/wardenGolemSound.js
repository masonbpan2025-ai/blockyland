// "Iron Golem vs Warden": synthesized 48 kHz stereo soundtrack synced directly to BODY_FIGHT HITS.
// Heavy iron clangs, Warden sculk heartbeat & roar, air shockwaves, deepslate shatter, and war drum pulse.
import { createEpicSound } from '../epicSound.js';
import { STRIDE, RATE, BAKE_FPS } from '../cineBodyFightOpus.js';
import { KEY_F } from './wardenGolemMoves.js';

export async function soundtrackOf({ story, SHOTS, HITS, MV, filmOf }) {
  const SR = 48000;
  const ctx = new OfflineAudioContext(2, Math.ceil(SR * story.duration), SR);
  const E = createEpicSound(ctx, { seed: 409 });
  const rr = E.rr;

  const ironClang = (t, g, p) => {
    E.noise(t, 0.004, { f0: 2900 * rr(0.92, 1.08), type: 'bandpass', q: 5.5, gain: g * 0.55, a: 0.001, r: 0.14, p });
    E.noise(t, 0.008, { f0: 1180 * rr(0.94, 1.06), type: 'bandpass', q: 4.0, gain: g * 0.65, a: 0.001, r: 0.16, p });
    E.membrane(t, 92 * rr(0.95, 1.05), [[1, 1, 0.18], [1.62, 0.55, 0.12], [2.38, 0.35, 0.08]], { gain: g * 0.9, out: E.sfx, p, strike: 1200, sag: 0.015 });
  };
  const titanThud = (t, g, p) => {
    E.noise(t, 0.014, { f0: 420 * rr(0.9, 1.1), type: 'bandpass', q: 0.85, gain: g * 0.95, a: 0.001, r: 0.12, p, pink: true });
    E.membrane(t, 60 * rr(0.94, 1.06), [[1, 1, 0.22], [1.55, 0.48, 0.14]], { gain: g * 1.15, out: E.sfx, p, strike: 750, sag: 0.02 });
  };
  const wave = (t, g, p) => {
    E.noise(t + 0.004, 0.04, { f0: 195, f1: 75, type: 'lowpass', gain: g, a: 0.003, r: 0.24, p, pink: true });
    E.noise(t + 0.02, 0.06, { f0: 980, f1: 420, type: 'bandpass', q: 0.5, gain: g * 0.32, a: 0.02, r: 0.16, p, pink: true });
  };
  const whoosh = (t, g, p, big) => E.swish(t - (big ? 0.16 : 0.09), { gain: g, len: big ? 0.26 : 0.14, pitch: big ? 0.52 : 0.92, p });
  const rubble = (t, g, p, n, span) => {
    E.noise(t, 0.05, { f0: 2100, type: 'bandpass', q: 0.7, gain: g * 0.8, a: 0.001, r: 0.16, p });
    E.noise(t, 0.08, { f0: 540, type: 'bandpass', q: 0.85, gain: g * 1.0, a: 0.001, r: 0.22, p, pink: true });
    titanThud(t, g * 0.95, p);
    for (let i = 0; i < n; i++) {
      const u = E.rnd() ** 1.65;
      E.noise(t + 0.02 + u * span, 0.003, { f0: rr(1400, 3900), type: 'bandpass', q: 7, gain: g * rr(0.14, 0.38) * (1 - u * 0.68), a: 0.001, r: rr(0.03, 0.09), p: p + rr(-0.4, 0.4) });
    }
  };
  const heartbeat = (t, g) => {
    E.membrane(t, 44, [[1, 1, 0.14], [1.9, 0.3, 0.08]], { gain: g, out: E.amb, p: 0.05 });
    E.membrane(t + 0.24, 38, [[1, 0.85, 0.18]], { gain: g * 0.78, out: E.amb, p: 0.05 });
  };
  const wardenRoar = (t, len, g) => {
    E.noise(t, len * 0.7, { f0: 145, f1: 78, type: 'bandpass', q: 2.2, gain: g, a: 0.08, r: len * 0.38, p: 0.1, pink: true });
    E.noise(t + 0.04, len * 0.55, { f0: 360, f1: 180, type: 'bandpass', q: 3.1, gain: g * 0.42, a: 0.06, r: len * 0.3, p: 0.15 });
  };

  // Deep Dark cavern ambience + echoing soul-fire wind
  E.wind(0, story.duration, { gain: 0.048, high: 0.45 });
  E.noise(0, story.duration, { f0: 76, type: 'lowpass', gain: 0.04, a: 0.4, r: 0.6, out: E.amb, pink: true });
  for (let t = 0.8; t < story.duration; t += rr(2.2, 4.2)) {
    E.noise(t, 0.003, { f0: rr(1100, 1900), type: 'bandpass', q: 12, gain: 0.045, a: 0.001, r: 0.09, out: E.amb, p: rr(-0.7, 0.7) });
  }

  // Warden sculk heartbeat at opening, stalemate, and cliffhanger loop!
  const cs = filmOf(KEY_F.CAUGHT_START, 'r5'), up = filmOf(KEY_F.UPPERCUT, 'r7'), st = filmOf(358, 'r8');
  for (const t of [0.15, 0.62, cs - 0.1, cs + 0.28, st + 0.25, st + 0.95]) heartbeat(t, 0.42);
  wardenRoar(0.22, 0.72, 0.34);
  wardenRoar(filmOf(228, 'r6a'), 0.55, 0.30);
  wardenRoar(st + 0.3, 0.85, 0.32);

  // Synced BODY_FIGHT hits!
  for (const h of HITS) {
    const t = h.t;
    const p = h.by === 'S' ? -0.18 : 0.18;
    const G = h.grade;
    const pow = [0.16, 0.34, 0.68, 1.02, 1.38][G];
    const s = h.sound ?? (h.kind === 'guard' ? 'block' : h.kind === 'head' ? 'crack' : 'body');
    if (s !== 'wall' && s !== 'fall') whoosh(t, 0.18 + 0.12 * pow, p, h.limb.endsWith('f') || G >= 3);
    if (G >= 2 && s !== 'wall' && s !== 'burst') wave(t, [0, 0, 0.16, 0.34, 0.56][G], p);
    if (G >= 4 && s !== 'wall' && s !== 'finish' && s !== 'burst') E.warDrum(t, { gain: 0.44, pitch: 0.68 });

    if (s === 'block') {
      ironClang(t, 0.62 * pow, p);
      titanThud(t, 0.42 * pow, p);
    } else if (s === 'catch') {
      ironClang(t, 0.78, 0);
      titanThud(t, 0.65, 0);
      wardenRoar(t + 0.06, 0.65, 0.25);
    } else if (s === 'body' || s === 'knee') {
      titanThud(t, 0.62 * pow, p);
      ironClang(t, 0.32 * pow, p);
    } else if (s === 'crack') {
      ironClang(t, 0.58 * pow, p);
      titanThud(t, 0.78 * pow, p);
    } else if (s === 'finish') {
      ironClang(t, 0.95, 0);
      titanThud(t, 1.15, 0);
      E.warDrum(t, { gain: 0.68, pitch: 0.58 });
      wardenRoar(t + 0.08, 0.6, 0.35);
    } else if (s === 'burst') {
      rubble(t, 0.96, -0.35, 58, 1.6);
      E.warDrum(t, { gain: 0.52, pitch: 0.62 });
    } else if (s === 'wall') {
      rubble(t, 1.15, 0.35, 92, 2.5);
      ironClang(t, 0.85, 0.35);
      E.warDrum(t, { gain: 0.65, pitch: 0.55 });
      for (const d of [0.22, 0.42, 0.68, 1.0]) rubble(t + d, 0.18, 0.35, 10, 0.55);
    } else if (s === 'fall') {
      titanThud(t, 0.62, p);
      rubble(t, 0.28, p, 12, 0.5);
    }
  }

  // Heavy titan footsteps across deepslate floor
  for (const s of SHOTS) {
    const b = MV[s.take];
    for (const k of ['N', 'S']) {
      if (['8'].includes(s.id)) continue;
      let run = 0;
      for (let f = s.from + 0.8; f < s.to; f += RATE / BAKE_FPS) {
        const i = Math.round((f - b.from) / RATE * BAKE_FPS) * STRIDE;
        const j = i - STRIDE;
        if (j < 0 || i >= b[k].length) continue;
        run += Math.hypot(b[k][i] - b[k][j], b[k][i + 2] - b[k][j + 2]);
        if (run > 0.72) {
          run = 0;
          const t = s.t0 + (f - s.from) / RATE;
          E.membrane(t, k === 'S' ? 86 : 58, [[1, 1, 0.10]], { gain: rr(0.11, 0.17), out: E.sfx, p: k === 'S' ? -0.2 : 0.2 });
        }
      }
    }
  }

  // Driving Deep Dark cinematic war drums & dark bass drone locked to KEY_F
  const tF = filmOf(24, 'r2'), tC = filmOf(174, 'r5'), tW = filmOf(264, 'r6b'), tR = filmOf(304, 'r7'), tE = filmOf(358, 'r8');
  E.strings(0, tF, ['C2', 'G2'], { gain: 0.055 });
  E.strings(tF, tC - tF, ['C2', 'G2', 'Eb3'], { gain: 0.044, trem: 0.24 });
  E.strings(tC, tW - tC, ['Db2', 'Ab2', 'F3'], { gain: 0.048, trem: 0.28 });
  E.strings(tW, tE - tW, ['Bb1', 'F2', 'Db3'], { gain: 0.052, trem: 0.26 });
  E.strings(tE, story.duration - tE, ['C2', 'G2', 'C3'], { gain: 0.06 });

  const beat = 60 / 152;
  for (const [a, b, lift] of [[tF, cs, 1.05], [filmOf(228, 'r6a'), tW, 1.18], [tR, tE - 0.1, 1.25]]) {
    for (let t = a, n = 0; t < b; t += beat / 2, n++) {
      const m = n % 8;
      if (m === 0 || m === 3 || m === 6) E.warDrum(t, { gain: (m === 0 ? 0.22 : 0.15) * lift, pitch: m === 0 ? 0.76 : 0.98, p: m === 0 ? 0 : 0.22 });
      else if (m !== 1) E.fieldDrum(t, { gain: 0.045 * lift, p: -0.28 });
    }
  }
  E.timpani(filmOf(KEY_F.PIER_BURST, 'r3'), 'C2', { gain: 0.34 });
  E.timpani(filmOf(KEY_F.WALL_HIT, 'r6b'), 'Bb1', { gain: 0.38 });
  E.timpani(up, 'C2', { gain: 0.42 });

  const buffer = await ctx.startRendering();
  for (let c = 0; c < buffer.numberOfChannels; c++) {
    const x = buffer.getChannelData(c);
    for (let i = 0; i < x.length; i++) {
      const a = Math.abs(x[i]);
      if (a > 0.72) x[i] = Math.sign(x[i]) * (0.72 + 0.16 * Math.tanh((a - 0.72) / 0.16));
    }
  }
  return { buffer, report: { silent: false, sweeps: E.sweeps } };
}
