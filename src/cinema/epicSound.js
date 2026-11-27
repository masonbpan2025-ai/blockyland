// Cinematic sound for the films, synthesised with Web Audio (no recorded samples): an orchestra (string ensembles, low
// horns, a wordless choir, timpani and war drums, harp and lute) and battle foley (bow strings, arrows that whistle past
// and thud into earth, wood or armour, steel on steel, shields, bodies, a ram on a gate, war horns, a roaring army, fire,
// wind, water). Made to sound like a historical epic, not a computer game: no bare square, triangle or sine beeps; every
// sound is built from noise, detuned ensembles, inharmonic (modal) partials, plucked strings (Karplus-Strong) and a dark
// hall reverb, with soft attacks for the music and layered transients for the hits.
//
// Usage (inside a film's soundtrack(), on an OfflineAudioContext):
//   const E = createEpicSound(ctx, { master });   // master: the bus everything ends in
//   E.strings(t, 6, ['D3', 'A3', 'F4']); E.horn(t, 3, ['D2', 'A2']); E.timpani(t, 'D2'); E.volley(t, 30); ...

const NOTE = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
/** 'A4' -> 440; a number passes through as Hz. */
export function hz(n) {
  if (typeof n === 'number') return n;
  const m = /^([A-G][#b]?)(-?\d)$/.exec(n);
  if (!m) throw new Error('bad note ' + n);
  return 440 * 2 ** ((NOTE[m[1]] + (+m[2] + 1) * 12 - 69) / 12);
}

export function createEpicSound(ctx, { seed = 7, master = ctx.destination } = {}) {
  const SR = ctx.sampleRate;
  let s = seed >>> 0 || 1;
  const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
  const rr = (a, b) => a + (b - a) * rnd();
  const E = .0001, sweeps = [];

  // ---------------------------------------------------------------- busses and reverbs
  /** A hall impulse: early reflections, then a decorrelated tail that gets darker as it decays (air absorption). */
  function hallIR(len, decay, darken, pre = .012) {
    const b = ctx.createBuffer(2, Math.floor(SR * len), SR);
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c);
      let lp = 0, lp2 = 0;
      for (let i = 0; i < d.length; i++) {
        const tt = i / SR, k = Math.max(.025, .55 * Math.exp(-tt * darken));
        lp += k * ((rnd() * 2 - 1) - lp); lp2 += k * (lp - lp2);
        d[i] = tt < pre ? 0 : lp2 * 2.2 * Math.exp(-(tt - pre) * decay) * Math.min(1, (tt - pre) / .02);
      }
      for (const [dt, g] of [[.017, .32], [.029, .26], [.041, .2], [.057, .16], [.073, .11]]) d[Math.floor((dt + c * .0037) * SR)] += g * (c ? -1 : 1);
    }
    return b;
  }
  const mkVerb = (ir, gain) => { const cv = ctx.createConvolver(); cv.buffer = ir; const g = ctx.createGain(); g.gain.value = gain; cv.connect(g).connect(master); return cv; };
  const hall = mkVerb(hallIR(3.6, 1.7, 1.4), .55); // the big dark hall the music and the battle sit in
  const room = mkVerb(hallIR(1.1, 5.5, 3), .4);    // a stone room / courtyard

  /** A bus with a dry level, a hall send and a room send. */
  const ducks = [];
  const bus = (dry, hallSend, roomSend = 0) => {
    const g = ctx.createGain(); g.gain.value = dry; g.connect(master);
    const i = ctx.createGain(); i.gain.value = 1;
    const d = ctx.createGain(); d.gain.value = 1; i.connect(d).connect(g); ducks.push(d);
    if (hallSend) { const h = ctx.createGain(); h.gain.value = hallSend; d.connect(h).connect(hall); }
    if (roomSend) { const r = ctx.createGain(); r.gain.value = roomSend; d.connect(r).connect(room); }
    return i;
  };
  const music = bus(.5, .55), sfx = bus(.9, .22, .25), amb = bus(.6, .15);
  const [musicDuck, , ambDuck] = ducks;
  /** Duck the music (and the ambience) under a line of dialogue from t0 to t1 (level: the gain while ducked). */
  function duck(t0, t1, level = .5) {
    for (const g of [musicDuck, ambDuck]) {
      g.gain.setTargetAtTime(level, Math.max(0, t0 - .15), .08);
      g.gain.setTargetAtTime(1, t1 + .1, .35);
    }
  }
  const lvl = { music: 1, sfx: 1, amb: 1 };

  // shared noise: white and pink (pink: Paul Kellet's filter)
  const noiseBuf = (pink) => {
    const b = ctx.createBuffer(1, SR * 4, SR), d = b.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < d.length; i++) {
      const w = rnd() * 2 - 1;
      if (!pink) { d[i] = w; continue; }
      b0 = .99886 * b0 + w * .0555179; b1 = .99332 * b1 + w * .0750759; b2 = .969 * b2 + w * .153852; b3 = .8665 * b3 + w * .3104856; b4 = .55 * b4 + w * .5329522; b5 = -.7616 * b5 - w * .016898;
      d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * .5362) * .11; b6 = w * .115926;
    }
    return b;
  };
  const WHITE = noiseBuf(false), PINK = noiseBuf(true);

  const pan = (out, p) => { if (!p) return out; const n = ctx.createStereoPanner(); n.pan.value = Math.max(-1, Math.min(1, p)); n.connect(out); return n; };
  /** An envelope gain: attack a, hold to len, release r (exponential ends). */
  function env(t0, len, peak, a = .01, r = .1, out) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(E, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(E * 2, peak), t0 + Math.max(.002, a));
    if (len > a) g.gain.setValueAtTime(Math.max(E * 2, peak), t0 + len);
    g.gain.exponentialRampToValueAtTime(E, t0 + Math.max(a, len) + r);
    g.connect(out);
    return g;
  }
  /** Filtered noise: f0 -> f1 over len (type, q), shaped by an attack/release envelope. */
  function noise(t0, len, { f0 = 1000, f1 = f0, type = 'bandpass', q = 1, gain = .3, a = .005, r = .05, out = sfx, pink = false, p = 0, rate = 1 } = {}) {
    const n = ctx.createBufferSource(); n.buffer = pink ? PINK : WHITE; n.loop = true; n.playbackRate.value = rate;
    // a low band of noise sliding down for a while is the "booom" of a game explosion: recorded for the sound check
    if (type === 'lowpass' && f0 < 300 && f1 <= f0 && len < .3 && a + len + r > .1) sweeps.push({ t: t0, kind: 'thump', f0: Math.round(f0), f1: Math.round(f1), by: `${(new Error().stack.split('\n')[2] ?? '').trim().replace(/^at /, '').split(' ')[0]}` });
    if ((type === 'lowpass' || type === 'bandpass') && f1 < 300 && f1 < f0 * .8 && a + len + r > .3) sweeps.push({ t: t0, kind: 'boom', f0: Math.round(f0), f1: Math.round(f1), by: (new Error().stack.split('\n')[2] ?? '').trim().replace(/^at /, '').split(' ')[0] });
    const f = ctx.createBiquadFilter(); f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(f0, t0); f.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + a + len + r);
    n.connect(f).connect(env(t0, len, gain, a, r, pan(out, p)));
    n.start(t0, rnd() * 3); n.stop(t0 + a + len + r + .05);
    return f;
  }
  /** One oscillator note with its own envelope (used inside richer instruments only). */
  function osc(t0, f0, len, { type = 'sine', f1 = f0, gain = .2, a = .01, r = .1, out = sfx, detune = 0, p = 0, glide = len } = {}) {
    // any pure or bright waveform sliding far in pitch, fast (e.g. a laser "pew"/"biu" or kick "boo") is a game sound:
    // recorded and kept for check-film-sound.mjs; no instrument or foley here should make one
    if (f1 !== f0 && Math.abs(Math.log(f1 / f0)) > .12 && glide < .5) sweeps.push({ t: t0, kind: 'sweep', f0: Math.round(f0), f1: Math.round(f1), by: (new Error().stack.split('\n')[2] ?? '').trim().replace(/^at /, '').split(' ')[0] });
    const o = ctx.createOscillator(); o.type = type; o.detune.value = detune;
    o.frequency.setValueAtTime(f0, t0); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t0 + glide);
    o.connect(env(t0, len, gain, a, r, pan(out, p)));
    o.start(t0); o.stop(t0 + a + len + r + .05);
    return o;
  }
  // Foley is made of filtered noise only: no oscillator sweeps and no ringing partials (those read as game sounds).
  /** A mass hitting something: the dull slap of the surface struck, short, mid-band. No low thump: a burst of low
   *  noise under the picture is the "boom" of a video game (the user rejected it everywhere). */
  function thud(t0, { f = 180, len = .12, gain = .4, p = 0, out = sfx } = {}) {
    noise(t0, .003, { f0: Math.max(450, f * 2.6), type: 'bandpass', q: .9, gain: gain * .55, a: .001, r: Math.min(.07, len * .5), p, pink: true, out });
  }
  /** A body that rings for a moment when struck (wood, a shield, a door): a narrow band of noise. */
  function knock(t0, { f = 340, q = 2.5, len = .07, gain = .3, p = 0, out = sfx } = {}) {
    noise(t0, .003, { f0: f * rr(.95, 1.05), type: 'bandpass', q, gain, a: .001, r: len, p, pink: true, out });
  }
  /** Inharmonic partials with their own decays: struck metal, bells, the body of a drum. */
  function modal(t0, f0, partials, { gain = .2, out = sfx, p = 0, decay = 1 } = {}) {
    for (const [ratio, g, d] of partials) osc(t0, f0 * ratio * rr(.995, 1.005), .001, { gain: gain * g, a: .001, r: d * decay, out, p });
  }
  /** Karplus-Strong plucked string, rendered into a buffer (cached by pitch and brightness). */
  const ksCache = new Map();
  function ksBuffer(f, len, bright) {
    const key = `${f.toFixed(2)}|${len}|${bright}`;
    if (ksCache.has(key)) return ksCache.get(key);
    const n = Math.floor(SR * len), b = ctx.createBuffer(1, n, SR), d = b.getChannelData(0), P = Math.max(2, Math.round(SR / f)), line = new Float32Array(P);
    let ss = 99 + Math.round(f);
    const r2 = () => (ss = ss * 16807 % 2147483647) / 2147483647;
    let lpN = 0; for (let i = 0; i < P; i++) { lpN += bright * ((r2() * 2 - 1) - lpN); line[i] = lpN; }
    const damp = .5 - .004 * (1 - bright);
    for (let i = 0, j = 0; i < n; i++, j = (j + 1) % P) { const nx = (j + 1) % P; const y = line[j]; d[i] = y; line[j] = (y + line[nx]) * damp * .998; }
    ksCache.set(key, b);
    return b;
  }
  function pluck(t0, note, { gain = .3, len = 2.2, bright = .6, out = music, p = 0, body = 1 } = {}) {
    const f = hz(note), src = ctx.createBufferSource(); src.buffer = ksBuffer(f, len, bright);
    const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 60;
    const bodyF = ctx.createBiquadFilter(); bodyF.type = 'peaking'; bodyF.frequency.value = 220 * body; bodyF.gain.value = 5; bodyF.Q.value = 1.2;
    const g = ctx.createGain(); g.gain.value = gain;
    src.connect(hp).connect(bodyF).connect(g).connect(pan(out, p));
    src.start(t0); src.stop(t0 + len);
  }

  // ---------------------------------------------------------------- the orchestra
  /** A string section: every note is six detuned saws through a soft low-pass, slow bow attack, gentle vibrato. */
  function strings(t0, len, notes, { gain = .06, a = .8, r = 1.6, bright = 1, out = music, trem = 0, p = 0 } = {}) {
    for (const n of notes) {
      const f = hz(n), lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = .5;
      const cut = Math.min(9000, (900 + f * 3.2) * bright);
      lp.frequency.setValueAtTime(cut * .5, t0); lp.frequency.linearRampToValueAtTime(cut, t0 + a); lp.frequency.linearRampToValueAtTime(cut * .7, t0 + a + len + r);
      const peq = ctx.createBiquadFilter(); peq.type = 'peaking'; peq.frequency.value = 2400; peq.gain.value = -6; peq.Q.value = .8;
      const g = env(t0, len, gain, a, r, pan(out, p));
      let into = g;
      if (trem) { const tg = ctx.createGain(); tg.gain.value = .55; const l = ctx.createOscillator(); l.frequency.value = trem; const lg = ctx.createGain(); lg.gain.value = .45; l.connect(lg).connect(tg.gain); l.start(t0); l.stop(t0 + a + len + r + .1); tg.connect(g); into = tg; }
      lp.connect(peq).connect(into);
      const vib = ctx.createOscillator(), vg = ctx.createGain(); vib.frequency.value = rr(4.6, 5.6); vg.gain.value = f * .0035; vib.connect(vg);
      vib.start(t0); vib.stop(t0 + a + len + r + .1);
      for (let k = 0; k < 6; k++) {
        const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = rr(-11, 11);
        vg.connect(o.frequency);
        const og = ctx.createGain(); og.gain.value = 1 / 6; o.connect(og).connect(lp);
        o.start(t0 + rr(0, .04)); o.stop(t0 + a + len + r + .1);
      }
    }
  }
  /** Short bowed notes (spiccato) for a driving ostinato. */
  function spiccato(t0, note, { gain = .08, len = .14, out = music, p = 0 } = {}) {
    const f = hz(note), lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 1;
    lp.frequency.setValueAtTime(500 + f * 3, t0); lp.frequency.exponentialRampToValueAtTime(250 + f * 1.2, t0 + len);
    lp.connect(env(t0, len * .4, gain, .012, len * .8, pan(out, p)));
    for (let k = 0; k < 4; k++) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = rr(-9, 9); const og = ctx.createGain(); og.gain.value = .25; o.connect(og).connect(lp); o.start(t0); o.stop(t0 + len * 1.4 + .05); }
    noise(t0, .03, { f0: 1600, type: 'bandpass', q: .8, gain: gain * .12, out, p, pink: true }); // the bow's bite
  }
  /** French horns / low brass: saws through a low-pass that opens as the player blows (the brassy swell), a small
   * scoop up into the pitch, and breath. */
  function horn(t0, len, notes, { gain = .07, a = .35, r = .9, bright = 1, out = music, p = 0 } = {}) {
    for (const n of notes) {
      const f = hz(n), lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 2.2;
      const top = Math.min(5000, (f * 4 + 300) * bright);
      lp.frequency.setValueAtTime(f * 1.2, t0); lp.frequency.exponentialRampToValueAtTime(top, t0 + a * 1.4); lp.frequency.exponentialRampToValueAtTime(top * .6, t0 + a + len); lp.frequency.exponentialRampToValueAtTime(f, t0 + a + len + r);
      lp.connect(env(t0, len, gain, a, r, pan(out, p)));
      for (let k = 0; k < 3; k++) {
        const o = ctx.createOscillator(); o.type = 'sawtooth'; o.detune.value = rr(-6, 6);
        o.frequency.setValueAtTime(f * .97, t0); o.frequency.exponentialRampToValueAtTime(f, t0 + .12);
        const og = ctx.createGain(); og.gain.value = .33; o.connect(og).connect(lp); o.start(t0); o.stop(t0 + a + len + r + .1);
      }
      noise(t0, len * .6, { f0: f * 3, type: 'bandpass', q: 3, gain: gain * .06, a: a * .6, r, out, p });
    }
  }
  /** A great war horn (the call to battle): an animal horn blown hard, one note, rough and brassy, in a huge space.
   *  It sounds an octave above the note named (a horn has no sub-bass); no sub-octave and no big scoop in pitch, which
   *  made it a synthesiser's "bwooo". */
  function warHorn(t0, len = 3.2, note = 'D2', { gain = .35, p = 0 } = {}) {
    const f = hz(note) * 2;
    if (f < 100) sweeps.push({ t: t0, kind: 'ring', f0: Math.round(f), f1: Math.round(f), by: 'warHorn' });
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 3;
    lp.frequency.setValueAtTime(f * 2.5, t0); lp.frequency.exponentialRampToValueAtTime(f * 6, t0 + .5); lp.frequency.exponentialRampToValueAtTime(f * 4.5, t0 + len); lp.frequency.exponentialRampToValueAtTime(f * 2.5, t0 + len + .5); lp.Q.value = 1.2;
    const wob = ctx.createOscillator(), wg = ctx.createGain(); wob.frequency.value = 4.3; wg.gain.value = f * .012; wob.connect(wg); wob.start(t0); wob.stop(t0 + len + 1.2);
    const shaper = ctx.createWaveShaper(); const cur = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = i / 512 - 1; cur[i] = Math.tanh(x * 2.2); } shaper.curve = cur;
    const g = env(t0, len, gain, .3, .5, pan(sfx, p));
    const hs = ctx.createGain(); hs.gain.value = 1.4; g.connect(hs).connect(hall);
    lp.connect(shaper).connect(g);
    for (const [ratio, gg, det] of [[1, .5, -7], [1, .5, 8], [1, .3, 0], [2, .14, 4]]) {
      const o = ctx.createOscillator(); o.type = 'sawtooth'; o.detune.value = det;
      o.frequency.setValueAtTime(f * ratio * .985, t0); o.frequency.exponentialRampToValueAtTime(f * ratio, t0 + .15);
      wg.connect(o.frequency); const og = ctx.createGain(); og.gain.value = gg; o.connect(og).connect(lp); o.start(t0); o.stop(t0 + len + .8);
    }
    const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = f * .7; hp.Q.value = .7; // nothing under the note
    lp.disconnect(); lp.connect(hp).connect(shaper);
    noise(t0, len, { f0: f * 4, type: 'bandpass', q: 1.2, gain: gain * .3, a: .15, r: .4, out: sfx, p, pink: true }); // breath and rasp
    noise(t0, len, { f0: f * 8, type: 'bandpass', q: 2, gain: gain * .12, a: .2, r: .4, out: sfx, p, pink: true });
  }
  const VOWEL = { a: [[730, 1], [1090, .5], [2440, .25]], o: [[570, 1], [840, .45], [2410, .15]], u: [[300, 1], [870, .3], [2240, .1]], e: [[530, 1], [1840, .4], [2480, .2]] };
  /** A wordless choir: detuned voices through vowel formants, slow swell, vibrato. */
  function choir(t0, len, notes, { vowel = 'a', gain = .05, a = 1.2, r = 2, out = music, p = 0 } = {}) {
    for (const n of notes) {
      const f = hz(n), sum = ctx.createGain(); sum.gain.value = 1;
      const g = env(t0, len, gain, a, r, pan(out, p));
      for (const [ff, fg] of VOWEL[vowel]) { const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = ff * (f > 300 ? 1.08 : 1); bp.Q.value = 6; const bg = ctx.createGain(); bg.gain.value = fg * 3; sum.connect(bp).connect(bg).connect(g); }
      const vib = ctx.createOscillator(), vg = ctx.createGain(); vib.frequency.value = rr(4.8, 5.8); vg.gain.value = f * .006; vib.connect(vg); vib.start(t0); vib.stop(t0 + a + len + r + .1);
      for (let k = 0; k < 5; k++) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = rr(-14, 14); vg.connect(o.frequency); const og = ctx.createGain(); og.gain.value = .2; o.connect(og).connect(sum); o.start(t0 + rr(0, .15)); o.stop(t0 + a + len + r + .1); }
      noise(t0, len, { f0: VOWEL[vowel][1][0], type: 'bandpass', q: 4, gain: gain * .12, a, r, out, p, pink: true }); // breath
    }
  }
  /**
   * A struck skin, the way a real drum sounds: the stick's strike (a click of noise) rings a set of resonators tuned to
   * the skin's modes, [ratio, level, seconds to die away], which are not in tune with one another (a circular
   * membrane: 1, 1.59, 2.14, 2.30, 2.65...). The pitch sags only a few percent as the struck skin relaxes. A sine
   * swept down an octave or more (the old drums) is a synthesiser kick, the "boo" of a video game.
   */
  const pulses = new Map();
  /** The stick or mallet meeting the skin: one raised-cosine push w seconds long (a hard stick short, a felt mallet longer). */
  function pulse(w) {
    const n = Math.max(3, Math.round(w * SR)), key = n;
    if (!pulses.has(key)) { const b = ctx.createBuffer(1, n, SR), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = .5 - .5 * Math.cos(2 * Math.PI * (i + .5) / n); pulses.set(key, b); }
    return pulses.get(key);
  }
  function membrane(t0, f0, modes, { gain = .4, out = music, p = 0, strike = 2200, sag = .035 } = {}) {
    const w = 1 / strike, src = ctx.createBufferSource(); src.buffer = pulse(w);
    const o = pan(out, p);
    // a low mode ringing on as a note (under 160 Hz, longer than .4 s) is a synthesiser's "boo", not a struck skin
    const low = modes.find(([ratio, , d]) => f0 * ratio < 160 && d > .4);
    if (low) sweeps.push({ t: t0, kind: 'ring', f0: Math.round(f0 * low[0]), f1: Math.round(f0 * low[0]), by: (new Error().stack.split('\n')[2] ?? '').trim().replace(/^at /, '').split(' ')[0] });
    for (const [ratio, g, d] of modes) {
      const f = f0 * ratio * rr(.99, 1.01), bp = ctx.createBiquadFilter(); bp.type = 'bandpass';
      const Q = Math.max(1.5, Math.PI * f * d / 6.91); bp.Q.value = Q; // dies away by 60 dB in d seconds
      bp.frequency.setValueAtTime(f * (1 + sag), t0); bp.frequency.exponentialRampToValueAtTime(f, t0 + .15);
      // a resonator struck by a push of area w/2 rings at about (2 pi f / Q) * area: scale so each mode rings at g * gain
      const bg = ctx.createGain(); bg.gain.value = gain * g * Q / (2 * Math.PI * f * w / 2); src.connect(bp).connect(bg).connect(o);
    }
    src.start(t0);
  }
  /** Timpani: a tuned kettle drum (its modes nearly in tune, so it has a note), the felt stick's soft attack. */
  function timpani(t0, note = 'D2', { gain = .5, out = music, p = 0, roll = 0 } = {}) {
    const f = hz(note), hits = roll ? Math.floor(roll * 14) : 1;
    for (let i = 0; i < hits; i++) {
      const t = t0 + i / 14 + (roll ? rr(-.008, .008) : 0), k = roll ? .25 + .75 * (i / hits) ** 1.5 : 1;
      membrane(t, f, [[1, .8, .4], [1.5, .6, .35], [1.98, .45, .3], [2.44, .3, .25], [2.94, .2, .2]], { gain: gain * .75 * k * rr(.9, 1.05), out, p, strike: 2400, sag: .01 });
      noise(t, .008, { f0: 900, type: 'lowpass', q: .7, gain: gain * .4 * k, r: .06, out, p, pink: true }); // the felt
      noise(t, .006, { f0: 1600, type: 'bandpass', q: .9, gain: gain * .18 * k, r: .04, out, p, pink: true }); // the stick's edge
    }
  }
  /** A great war drum (an odaiko, a hide drum as tall as a man): a deep skin you feel, its slap, the hall booming. */
  function warDrum(t0, { gain = .5, pitch = 1, out = music, p = 0 } = {}) {
    const f = 115 * pitch * rr(.98, 1.02);
    membrane(t0, f, [[1, .4, .2], [1.59, .6, .18], [2.14, .5, .16], [2.3, .4, .14], [2.65, .3, .12], [2.92, .22, .1], [3.16, .16, .09]], { gain: gain * .7 * rr(.9, 1.05), out, p, strike: 3000, sag: .01 });
    noise(t0, .005, { f0: 2600, type: 'bandpass', q: .9, gain: gain * .3, a: .001, r: .04, out, p, pink: true }); // the stick's crack
    noise(t0, .012, { f0: 420, type: 'bandpass', q: 1.1, gain: gain * .6, a: .002, r: .09, out, p, pink: true }); // the hide's slap
  }
  /** A field drum: a rope-tuned snare drum, its skin and the rattle of its gut snares. */
  function fieldDrum(t0, { gain = .2, out = music, p = 0 } = {}) {
    membrane(t0, 185 * rr(.98, 1.02), [[1, 1, .2], [1.59, .6, .14], [2.14, .45, .1], [2.3, .35, .09]], { gain: gain * .45, out, p, strike: 4000 });
    noise(t0, .02, { f0: 3800, f1: 1800, type: 'bandpass', q: .8, gain, r: .16, out, p });
  }
  /** A church or tower bell: a long, inharmonic ring. */
  function bell(t0, note = 'D3', { gain = .2, out = music, p = 0 } = {}) {
    modal(t0, hz(note), [[.5, .5, 4.5], [1, 1, 3.5], [1.19, .55, 2.6], [1.5, .45, 2.2], [2, .38, 1.8], [2.51, .28, 1.3], [2.66, .2, 1.1], [3.01, .16, .9], [4.1, .1, .6]], { gain, out, p });
    noise(t0, .01, { f0: 3000, type: 'bandpass', q: 2, gain: gain * .4, r: .05, out, p });
  }
  /** A recorder / wooden flute line note: a breathy tone with vibrato that grows. */
  function flute(t0, note, len, { gain = .05, out = music, p = 0 } = {}) {
    const f = hz(note), lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = f * 3; lp.Q.value = .6;
    const g = env(t0, len, gain, .06, .18, pan(out, p)); lp.connect(g);
    const vib = ctx.createOscillator(), vg = ctx.createGain(); vib.frequency.value = 5.2; vg.gain.setValueAtTime(0, t0); vg.gain.linearRampToValueAtTime(f * .008, t0 + Math.min(len, .6)); vib.connect(vg); vib.start(t0); vib.stop(t0 + len + .3);
    for (const [r2, gg, type] of [[1, .8, 'sine'], [2, .12, 'sine'], [1, .25, 'triangle']]) { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f * r2; vg.connect(o.frequency); const og = ctx.createGain(); og.gain.value = gg; o.connect(og).connect(lp); o.start(t0); o.stop(t0 + len + .3); }
    noise(t0, len, { f0: f * 2, type: 'bandpass', q: 2, gain: gain * .18, a: .04, r: .15, out, p, pink: true });
  }

  // ---------------------------------------------------------------- battle foley
  /** Drawing a wooden bow or cranking a bowstring back: dry wood creak ticks + gentle cord friction. */
  function bowCreak(t0, { len = .42, gain = .16, p = 0 } = {}) {
    const steps = Math.max(3, Math.round(len / .11));
    for (let i = 0; i < steps; i++) {
      const dt = (i + rnd() * .45) * (len / steps);
      noise(t0 + dt, .005, { f0: rr(620, 1080), type: 'bandpass', q: 1.4, gain: gain * rr(.4, .9), a: .001, r: .028, p, pink: true });
    }
    noise(t0, len * .8, { f0: 460, type: 'bandpass', q: .8, gain: gain * .28, a: len * .3, r: .08, p, pink: true });
  }
  /** A bow loosed: crisp leather/cord snap, damped hardwood limb thwack, and arrow shelf brush (never a guitar-string pluck). */
  function bowRelease(t0, { gain = .25, p = 0 } = {}) {
    noise(t0, .004, { f0: rr(1100, 1450), type: 'bandpass', q: .75, gain: gain * 1.15, a: .001, r: .035, p, pink: false });
    knock(t0, { f: rr(210, 260), q: 1.6, len: .048, gain: gain * 1.05, p });
    noise(t0 + .003, .008, { f0: 2900, type: 'bandpass', q: .8, gain: gain * .55, a: .001, r: .028, p, pink: true });
  }
  /** One arrow past the ear: broadband wind cut & dry feather flutter panning smoothly across L-to-R (never a swept synth whistle). */
  function arrowBy(t0, { len = .18, gain = .24, p0 = -.6, p1 = .6, pitch = 1 } = {}) {
    const panner = ctx.createStereoPanner();
    panner.pan.setValueAtTime(Math.max(-1, Math.min(1, p0)), t0);
    panner.pan.linearRampToValueAtTime(Math.max(-1, Math.min(1, p1)), t0 + len);
    panner.connect(sfx);
    // Steady broadband air cut + crisp high feather flutter (low Q <= 0.85, zero swept bandpass laser whine)
    noise(t0, len * .35, { f0: 1550 * pitch, f1: 1280 * pitch, type: 'bandpass', q: .55, gain: gain * .9, a: len * .22, r: len * .45, out: panner, pink: true });
    noise(t0 + len * .05, len * .28, { f0: 3600 * pitch, type: 'bandpass', q: .75, gain: gain * .42, a: len * .15, r: len * .32, out: panner, pink: true });
  }
  /** A whole volley in the air: overlapping releases + steady broadband air rush overhead (never a rising-falling siren sweep). */
  function volley(t0, n = 30, { flight = 1.5, gain = .5, spread = .4 } = {}) {
    for (let i = 0; i < Math.min(n, 18); i++) bowRelease(t0 + rnd() * spread, { gain: gain * .24, p: rr(-.8, .8) });
    noise(t0 + .1, flight * .55, { f0: 1150, f1: 880, type: 'bandpass', q: .55, gain: gain * .34, a: flight * .35, r: .45, pink: true });
    for (let i = 0; i < 8; i++) arrowBy(t0 + rr(.15, flight * .72), { len: rr(.14, .22), gain: gain * .2, p0: rr(-1, 0), p1: rr(0, 1), pitch: rr(.88, 1.15) });
  }
  /** An arrow (or many) landing: into earth, into wood, off steel, into a body. */
  function arrowHit(t0, kind = 'earth', { gain = .25, p = 0 } = {}) {
    if (kind === 'earth') { noise(t0, .02, { f0: rr(350, 600), type: 'lowpass', gain, r: .09, p, pink: true }); }
    if (kind === 'wood') { knock(t0, { f: rr(420, 620), q: 3, len: .05, gain: gain * 1.1, p }); noise(t0, .006, { f0: 1700, type: 'bandpass', q: 1, gain: gain * .4, r: .03, p, pink: true }); }
    if (kind === 'armor') { noise(t0, .004, { f0: rr(2400, 3400), type: 'bandpass', q: 1.6, gain: gain * .7, r: .035, p, pink: true }); thud(t0, { f: 300, len: .05, gain: gain * .4, p }); }
    if (kind === 'flesh') { noise(t0, .03, { f0: 550, type: 'bandpass', q: .8, gain: gain * 1.1, r: .09, p }); noise(t0, .02, { f0: 1200, type: 'bandpass', q: 1, gain: gain * .3, r: .05, p }); }
  }
  /** Rain of arrows landing over a stretch of ground. */
  function arrowRain(t0, len, n, { gain = .2, kinds = ['earth', 'earth', 'earth', 'flesh', 'armor'] } = {}) {
    for (let i = 0; i < n; i++) arrowHit(t0 + rnd() * len, kinds[Math.floor(rnd() * kinds.length)], { gain: gain * rr(.4, 1), p: rr(-.9, .9) });
  }
  /** A blade cutting the air: wide rushing wind past steel (low Q, pink noise—never a resonant synth whistle). */
  function swish(t0, { gain = .2, len = .22, p = 0, pitch = 1 } = {}) {
    const f = noise(t0, len * .35, { f0: 480 * pitch, type: 'bandpass', q: .7, gain: gain * .75, a: len * .5, r: len * .3, p, pink: true });
    f.frequency.setValueAtTime(420 * pitch, t0); f.frequency.linearRampToValueAtTime(1150 * pitch, t0 + len * .55); f.frequency.linearRampToValueAtTime(500 * pitch, t0 + len);
  }
  /** Steel on steel: a sharp bite transient, bright ringing blade modes, and an audible metallic edge scrape. */
  function swordClash(t0, { gain = .35, p = 0, heavy = 1 } = {}) {
    const f0 = rr(420, 620) / Math.sqrt(heavy), parts = [];
    for (let i = 0; i < 14; i++) parts.push([rr(2.2, 11.5), rr(.22, .75), rr(.06, .28)]);
    noise(t0, .01, { f0: 4100, type: 'bandpass', q: .85, gain: gain * 1.15, a: .001, r: .055, p, pink: false }); // sharp steel spark bite
    modal(t0, f0, parts, { gain: gain * .13, p, decay: heavy * .7 });
    for (let i = 0; i < 5; i++) noise(t0 + i * .0035, .003, { f0: rr(2100, 5800), type: 'bandpass', q: 2.8, gain: gain * .46, a: .001, r: rr(.06, .16) * heavy, p, pink: true });
    noise(t0 + .008, .13 * heavy, { f0: 2550, type: 'bandpass', q: .85, gain: gain * .34, r: .14, p, pink: true }); // blade scrape
    noise(t0, .03, { f0: 540, type: 'lowpass', gain: gain * .55, r: .1, p });
    if (heavy > 1.2) noise(t0, .06, { f0: 720, type: 'bandpass', q: .85, gain: gain * .48, r: .14, p });
  }
  /** A blade or axe into a wooden shield: a deep knock, a crack, splinters. */
  function shieldHit(t0, { gain = .4, p = 0, breaks = false } = {}) {
    thud(t0, { f: 160, len: .14, gain: gain * .9, p });
    knock(t0, { f: rr(280, 360), q: 2.2, len: .1, gain: gain * .7, p });
    noise(t0, .012, { f0: 1300, type: 'bandpass', q: .9, gain: gain * .35, r: .06, p, pink: true });
    if (breaks) { noise(t0, .08, { f0: 1500, type: 'bandpass', q: .7, gain: gain * .5, r: .18, p, pink: true }); for (let i = 0; i < 7; i++) arrowHit(t0 + .05 + rnd() * .5, 'wood', { gain: gain * .3, p: p + rr(-.3, .3) }); }
  }
  /** A blow landing on a body in armour: a dull hit with a rattle of mail. */
  function bodyHit(t0, { gain = .35, p = 0 } = {}) {
    thud(t0, { f: 210, len: .1, gain: gain * 1.1, p });
    noise(t0, .008, { f0: 900, type: 'bandpass', q: .7, gain: gain * .25, r: .03, p, pink: true }); // leather and cloth
    mail(t0 + .01, { gain: gain * .35, p });
  }
  /** Chain mail and plates shaken: many tiny metal clicks. */
  function mail(t0, { gain = .15, p = 0, len = .25, n = 9 } = {}) {
    for (let i = 0; i < n; i++) noise(t0 + rnd() * len, .004, { f0: rr(1800, 3200), type: 'bandpass', q: 1.5, gain: gain * rr(.2, .6), r: .025, p: p + rr(-.2, .2), pink: true });
  }
  /** A body hitting the ground (and its gear). */
  function bodyFall(t0, { gain = .4, p = 0 } = {}) {
    thud(t0, { f: 150, len: .2, gain: gain * 1.1, p });
    noise(t0, .06, { f0: 500, type: 'lowpass', gain: gain * .5, r: .2, p, pink: true });
    for (let i = 0; i < 4; i++) noise(t0 + .02 + rnd() * .15, .004, { f0: rr(400, 900), type: 'lowpass', gain: gain * .25, r: .04, p, pink: true }); // grit
    mail(t0 + .02, { gain: gain * .35, p, len: .3 });
  }
  /** A soldier's sharp exertion breath under impact: husky aspirated chest noise (no pitched synth "biu" chirp). */
  function grunt(t0, { gain = .2, p = 0, pitch = 1, len = .22, vowel = 'a' } = {}) {
    len *= rr(.65, 1.25);
    const chestF = (vowel === 'o' ? 340 : 410) * clampPitch(pitch);
    noise(t0, len * .4, { f0: chestF, type: 'bandpass', q: 1.1, gain: gain * .55, a: .015, r: len * .55, p, pink: true });
    noise(t0, len * .35, { f0: 950 * clampPitch(pitch), type: 'bandpass', q: .9, gain: gain * .32, a: .01, r: len * .45, p, pink: true });
  }
  function clampPitch(v) { return Math.max(.7, Math.min(1.4, v)); }
  /** An army shouting as one (a war cry) or roaring in the distance: layered low breath & detuned voices, broad chest formants. */
  function roar(t0, len, { gain = .3, voices = 14, vowel = 'a', pitch = 1, p = 0, out = sfx } = {}) {
    const vc = Math.max(6, voices);
    for (let i = 0; i < vc; i++) {
      const f = rr(90, 165) * pitch, sum = ctx.createGain(), st = t0 + rr(0, .3), ln = len * rr(.75, 1); sum.gain.value = 1;
      const g = env(st, ln, gain * .55 / Math.sqrt(vc), rr(.12, .35), rr(.3, .7), pan(out, p + rr(-.6, .6)));
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1200; lp.connect(g);
      for (const [ff, fg] of VOWEL[vowel]) { const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = ff * rr(.85, 1.05); bp.Q.value = 1.5; const bg = ctx.createGain(); bg.gain.value = fg * 1.4; sum.connect(bp).connect(bg).connect(lp); }
      const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f, st); o.frequency.linearRampToValueAtTime(f * .96, st + ln + .4);
      const vib = ctx.createOscillator(), vg = ctx.createGain(); vib.frequency.value = rr(5, 8); vg.gain.value = f * .025; vib.connect(vg).connect(o.frequency); vib.start(st); vib.stop(st + ln + 1);
      o.connect(sum); o.start(st); o.stop(st + ln + 1);
    }
    noise(t0, len, { f0: 620, type: 'bandpass', q: .7, gain: gain * .55, a: .25, r: .6, pink: true, out, p });
  }
  /** Marching feet: heavy boots in step (many men), each step a low thud and gravel. */
  /** A battle all around, beyond the fighters on screen: steel on steel near and far, shields struck, armor clatter,
   *  and the deep war roar swelling and falling. density: clashes per second. */
  function melee(t0, t1, { density = 3.5, gain = .14, p = 0 } = {}) {
    for (let t = t0 + rnd() / density; t < t1; t += rr(.4, 1.6) / density) {
      const far = rnd(), g = gain * (1 - far * .7), q = p + rr(-.95, .95), kind = rnd();
      if (kind < .55) swordClash(t, { gain: g * 1.1, heavy: rr(.8, 1.5), p: q });
      else if (kind < .8) shieldHit(t, { gain: g * .9, p: q });
      else { bodyHit(t, { gain: g * .85, p: q }); if (rnd() < .25) grunt(t + .02, { gain: g * .35, pitch: rr(.8, 1.2), p: q, vowel: 'ao'[Math.floor(rnd() * 2)] }); }
    }
    for (let t = t0; t < t1; t += rr(2.5, 4.5)) roar(t, Math.min(rr(1.8, 3), t1 - t + .5), { gain: gain * .45, voices: 12, pitch: rr(.75, .92), vowel: 'ao'[Math.floor(rnd() * 2)], p: p + rr(-.5, .5) });
  }
  function march(t0, t1, { rate = 1.9, gain = .15, p = 0 } = {}) {
    for (let t = t0, i = 0; t < t1; t += 1 / rate, i++) {
      for (let k = 0; k < 5; k++) { const tt = t + rr(0, .06); noise(tt, .02, { f0: 350, type: 'lowpass', gain: gain * rr(.5, 1), r: .1, p: p + rr(-.6, .6) }); noise(tt, .015, { f0: 2400, type: 'bandpass', q: 1, gain: gain * .25, r: .05, p: p + rr(-.6, .6), pink: true }); }
      if (i % 2 === 0) mail(t, { gain: gain * .3, p, n: 4 });
    }
  }
  /** Horses or wolves at the gallop: rolling hoofbeats in threes. */
  function gallop(t0, t1, { rate = 2.4, gain = .2, p = 0, riders = 4 } = {}) {
    for (let r = 0; r < riders; r++) {
      const off = rnd() / rate, rp = p + rr(-.7, .7);
      for (let t = t0 + off; t < t1; t += 1 / rate) for (const d of [0, .08, .17]) { noise(t + d, .015, { f0: 420, type: 'lowpass', gain: gain * rr(.6, 1), r: .09, p: rp }); thud(t + d, { f: 150, len: .08, gain: gain * .8, p: rp }); }
    }
  }
  /** A battering ram on a gate: the boom, the timber's crack, the shudder of the doors, dust and grit after. */
  function ramHit(t0, { gain = .7, p = 0 } = {}) {
    thud(t0, { f: 160, len: .22, gain: gain * 1.1, p });
    noise(t0, .04, { f0: 380, type: 'lowpass', q: .7, gain: gain * .5, r: .25, p, pink: true });
    noise(t0 + .03, .4, { f0: 240, type: 'bandpass', q: 3, gain: gain * .2, a: .05, r: .3, p, pink: true }); // the timbers groan
    noise(t0 + .02, .05, { f0: 1100, type: 'bandpass', q: .8, gain: gain * .25, r: .15, p, pink: true }); // crack
    for (let i = 0; i < 6; i++) arrowHit(t0 + .2 + rnd() * .9, 'earth', { gain: gain * .06, p: p + rr(-.4, .4) }); // grit falling
  }
  /** Real theatrical sub-bass explosion/concussion impact (damped drumhead chest-thump + steady air displacement, 0 synth sweeps). */
  function explosionBass(t0, { gain = .75, len = .42, p = 0 } = {}) {
    membrane(t0, 62 * rr(.96, 1.04), [[1, 1.0, .28], [1.59, .7, .22], [2.14, .45, .18], [2.65, .28, .14]], { gain: gain * .9, out: sfx, p, strike: 1800, sag: .02 });
    noise(t0, Math.max(.32, len), { f0: 115, f1: 115, type: 'lowpass', q: .65, gain: gain * .58, a: .006, r: .26, pink: true, out: sfx, p });
    noise(t0, .04, { f0: 1400, type: 'bandpass', q: .7, gain: gain * .32, a: .002, r: .16, pink: true, out: sfx, p });
  }
  /** The gate giving way: a splintering crack, heavy sub-bass concussion, a long collapse of timber and stone. */
  function gateBurst(t0, { gain = .9, p = 0 } = {}) {
    ramHit(t0, { gain, p });
    explosionBass(t0, { gain: gain * .95, len: .48, p });
    noise(t0, .35, { f0: 3000, f1: 600, type: 'bandpass', q: .9, gain: gain * .5, r: .5, p });
    noise(t0 + .05, .2, { f0: 700, type: 'bandpass', q: .7, gain: gain * .45, a: .01, r: .6, p, pink: true }); // timber and stone coming down
    for (let i = 0; i < 18; i++) shieldHit(t0 + .2 + rnd() * 1.8, { gain: gain * .18 * (1 - i / 22), p: p + rr(-.7, .7) });
    noise(t0 + .3, 2.2, { f0: 450, f1: 320, type: 'lowpass', gain: gain * .22, a: .3, r: 1.2, pink: true, p }); // rubble settling
  }
  /** Fire burning: a low roar with cracks and pops. */
  function fire(t0, len, { gain = .12, p = 0, out = amb } = {}) {
    noise(t0, len, { f0: 300, type: 'lowpass', q: .5, gain, a: .8, r: 1.2, pink: true, out, p });
    noise(t0, len, { f0: 900, type: 'bandpass', q: .5, gain: gain * .35, a: 1, r: 1.2, pink: true, out, p });
    for (let t = t0 + rr(.2, 1); t < t0 + len; t += rr(.25, 1.4)) noise(t, .006, { f0: rr(700, 1800), type: 'bandpass', q: .8, gain: gain * rr(.15, .5), r: .05, out, p: p + rr(-.6, .6), pink: true });
  }
  /** Wind: two bands of noise breathing slowly. */
  function wind(t0, len, { gain = .1, p = 0, high = 1, out = amb } = {}) {
    for (const [f, q, g, lfo] of [[350 * high, .7, 1, .13], [900 * high, 3, .45, .21]]) {
      const n = ctx.createBufferSource(); n.buffer = PINK; n.loop = true;
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = q; bp.frequency.value = f;
      const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = lfo; lg.gain.value = f * .45; l.connect(lg).connect(bp.frequency);
      const sw = ctx.createGain(); sw.gain.value = .6; const l2 = ctx.createOscillator(), l2g = ctx.createGain(); l2.frequency.value = lfo * .7; l2g.gain.value = .4; l2.connect(l2g).connect(sw.gain);
      n.connect(bp).connect(sw).connect(env(t0, len, gain * g, 1.5, 2, pan(out, p)));
      for (const x of [n, l, l2]) { x.start(t0, x === n ? rnd() * 3 : undefined); x.stop(t0 + len + 3.6); }
    }
  }
  /** Water: a splash (something falling in) or lapping waves. */
  function splash(t0, { gain = .4, p = 0, size = 1 } = {}) {
    noise(t0, .05 * size, { f0: 1200, f1: 3000, type: 'bandpass', q: .7, gain, r: .4 * size, p });
    thud(t0, { f: 220, len: .15, gain: gain * .6, p });
    noise(t0 + .05, .25 * size, { f0: 900, f1: 400, type: 'lowpass', gain: gain * .35, a: .02, r: .5 * size, p, pink: true }); // the water falling back
    for (let i = 0; i < 18 * size; i++) noise(t0 + .1 + rnd() * 1.1 * size, .004, { f0: rr(1200, 3500), type: 'bandpass', q: 1.2, gain: gain * rr(.04, .12), r: .03, p: p + rr(-.4, .4), pink: true }); // drops
  }
  function waves(t0, len, { gain = .12, p = 0 } = {}) {
    for (let t = t0; t < t0 + len; t += rr(2.6, 4)) noise(t, 1.2, { f0: 500, f1: 1400, type: 'lowpass', gain, a: .9, r: 1.6, pink: true, out: amb, p: p + rr(-.5, .5) });
  }
  /** A wet heavy squelch (a slime landing). */
  function squelch(t0, { gain = .4, p = 0 } = {}) {
    noise(t0, .05, { f0: 800, f1: 450, type: 'lowpass', q: 2, gain, r: .22, p });
    thud(t0, { f: 170, len: .2, gain: gain * .8, p });
    for (let i = 0; i < 5; i++) noise(t0 + .05 + rnd() * .3, .01, { f0: rr(500, 1100), type: 'bandpass', q: 1.5, gain: gain * .12, r: .06, p, pink: true });
  }
  /** The End-Walkers' blink: cold displaced air rush (low Q breath, no sci-fi pitch chirp). */
  function blink(t0, { gain = .25, p = 0 } = {}) {
    noise(Math.max(0, t0 - .14), .1, { f0: 650, type: 'bandpass', q: .7, gain: gain * .4, a: .12, r: .06, p, pink: true });
    thud(t0, { f: 160, len: .16, gain: gain * .85, p });
  }
  /** Something dissolving into smoke (an End-Walker's death). */
  function poof(t0, { gain = .25, p = 0 } = {}) {
    noise(t0, .2, { f0: 1100, f1: 600, type: 'lowpass', gain, a: .03, r: .5, pink: true, p });
  }
  /** A beacon catching: a whoomph of air drawn into fire, a deep boom, then roaring flame. */
  function ignite(t0, { gain = .6, p = 0, burn = 4 } = {}) {
    const pre = Math.max(0, t0 - .35);
    const f = noise(pre, .2, { f0: 200, f1: 1800, type: 'lowpass', q: 1, gain: gain * .5, a: .3, r: .4, p, pink: true }); f.frequency.setValueAtTime(150, pre); f.frequency.exponentialRampToValueAtTime(1800, t0 + .1);
    thud(t0, { f: 170, len: .25, gain: gain, p }); noise(t0, .1, { f0: 600, type: 'lowpass', gain: gain * .4, r: .6, pink: true, p }); // the flame takes
    fire(t0 + .1, burn, { gain: gain * .22, p, out: sfx });
  }
  /** Footsteps of one person on stone. */
  function steps(t0, t1, { rate = 2, gain = .1, p = 0 } = {}) {
    for (let t = t0; t < t1; t += 1 / rate) { noise(t, .012, { f0: 1800, type: 'bandpass', q: 1.3, gain, r: .05, p }); noise(t, .02, { f0: 500, type: 'lowpass', gain: gain * .7, r: .06, p }); }
  }
  /** A crowd of courtiers murmuring. */
  function murmur(t0, len, { gain = .06, p = 0 } = {}) {
    for (let i = 0; i < 8; i++) { const st = t0 + rnd() * .5; for (let t = st; t < t0 + len; t += rr(.3, .9)) grunt(t, { gain: gain * rr(.2, .6), p: p + rr(-.8, .8), pitch: rr(1, 1.6), len: rr(.15, .35), vowel: 'aeou'[Math.floor(rnd() * 4)] }); }
  }
  /** A great impact under the picture (a heavy hit, a fall, a reveal): a deep thud and the hall's rumble. */
  function boom(t0, { gain = .6, len = 1.8, p = 0 } = {}) {
    void t0; void gain; void len; void p; // silent: no boom under the picture (it read as a video game's)
  }
  /** A riser into a big moment: a reversed swell of noise and strings. */
  function riser(t0, len, { gain = .2, p = 0 } = {}) {
    const f = noise(t0, .05, { f0: 300, f1: 4000, type: 'bandpass', q: 1.2, gain, a: len, r: .05, pink: true, p });
    f.frequency.setValueAtTime(300, t0); f.frequency.exponentialRampToValueAtTime(4000, t0 + len);
  }
  /** A deep drone (the dark): low strings, a sub, a slow-beating cluster. */
  function drone(t0, len, notes = ['D1', 'A1'], { gain = .08 } = {}) {
    strings(t0, len, notes, { gain, a: 2.5, r: 3, bright: .45 });
    for (const n of notes) osc(t0, hz(n), len, { type: 'sine', gain: gain * .9, a: 2, r: 3, out: music });
  }

  return {
    hz, music, sfx, amb, hall, room, lvl, duck,
    strings, spiccato, horn, warHorn, choir, timpani, warDrum, fieldDrum, bell, flute, pluck,
    bowCreak, bowRelease, arrowBy, volley, arrowHit, arrowRain, swish, swordClash, shieldHit, bodyHit, mail, bodyFall, grunt, roar,
    melee, march, gallop, ramHit, gateBurst, explosionBass, fire, wind, splash, waves, squelch, blink, poof, ignite, steps, murmur, boom, riser, drone,
    noise, rnd, rr, membrane, sweeps,
  };
}
