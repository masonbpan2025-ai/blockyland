// The sound of "POV: You Raised Emerald Prices". The CATAPULT skill test's design (catapultOpusSound.js) on this film's
// clock: every blow stands on the throws, the breaks' own landings and the giant's footfalls. What is the short's own: a
// drum on the first frame, the small ring of the emerald caught, and the end: all of it is cut away as the merchant comes
// up, and he says "Hmm." twice.
import { DURATION, shotBy, THROWS, HITS, LOAD } from './villagerCatapultStory.js';
import { PERCHED, TAG } from './villagerCatapultPlay.js';
import { createEpicSound } from '../epicSound.js';

export async function soundtrackOf({ BRK, play }) {
  const SR = 48000, ctx = new OfflineAudioContext(2, Math.ceil(SR * DURATION), SR), master = ctx.createGain(), bed = ctx.createGain(), glue = ctx.createDynamicsCompressor(), limiter = ctx.createDynamicsCompressor(), out = ctx.createGain();
  const set = (c, threshold, ratio, attack, release, knee) => { for (const [k, v] of Object.entries({ threshold, ratio, attack, release, knee })) c[k].value = v; };
  master.gain.value = 2.5; set(glue, -17, 3, .006, .2, 8); set(limiter, -4, 20, .001, .09, 0); out.gain.value = .7; master.connect(bed).connect(glue).connect(limiter).connect(out).connect(ctx.destination);
  // the drop: the siege goes to almost nothing across the cut to him, and stays there
  bed.gain.setValueAtTime(1, 0); bed.gain.setValueAtTime(1, 26.86); bed.gain.exponentialRampToValueAtTime(.045, 27.06); bed.gain.setValueAtTime(.045, 27.9); bed.gain.linearRampToValueAtTime(.16, 28.3); bed.gain.setValueAtTime(.16, DURATION); // (a little wind comes back under his stare)
  const E = createEpicSound(ctx, { seed: 91, master }), at = n => shotBy(n).at, end = n => shotBy(n).end, rr = E.rr;
  const thud = (t, { f = 180, len = .12, gain = .4, p = 0 } = {}) => E.noise(t, .003, { f0: Math.max(450, f * 2.6), type: 'bandpass', q: .9, gain: gain * .55, a: .001, r: Math.min(.07, len * .5), p, pink: true });
  const knock = (t, { f = 340, q = 2.5, len = .07, gain = .3, p = 0 } = {}) => E.noise(t, .003, { f0: f * rr(.95, 1.05), type: 'bandpass', q, gain, a: .001, r: len, p, pink: true });

  // ------------------------------------------------------------------ beds: wind high on the wall, the host on the plain, stone walls inside
  E.wind(0, end(1) + .3, { gain: .15 }); E.wind(end(1), DURATION - end(1), { gain: .05 });
  const host = (t0, t1, g, near = 0) => { const L = t1 - t0; E.roar(t0, L, { gain: g, voices: 18, vowel: 'o', pitch: .72, out: E.amb }); E.noise(t0, L, { f0: 210, f1: 210, type: 'bandpass', q: .5, gain: g * .9, a: .12, r: .3, pink: true, out: E.amb });
    for (let t = t0 + .1; t < t1; t += rr(.09, .24)) E.mail(t, { gain: g * (.18 + .5 * near) * rr(.4, 1), p: rr(-.8, .8), len: .14, n: 4 }); for (let t = t0 + .3; t < t1; t += rr(.35, .8)) E.grunt(t, { gain: g * (.35 + .9 * near), p: rr(-.8, .8), pitch: rr(.7, .95), len: rr(.2, .5), vowel: 'ao'[Math.floor(rr(0, 2))] }); };
  host(0, end(1), .2, .1); host(at(2), end(4), .11, .55); host(at(5), end(5), .26, .6); host(at(6), end(6), .08); host(at(10), end(10), .16, .25); host(at(11), end(15), .03);
  // the host's drum, from the first frame; it doubles as the engines are made ready
  E.warDrum(.02, { gain: .5, pitch: .7, p: 0 }); E.warDrum(.3, { gain: .26, pitch: .78, p: -.2 });
  for (let t = .92, i = 1; t < end(5); t += .92, i++) { E.warDrum(t, { gain: i % 4 === 0 ? .3 : .2, pitch: .72, p: -.3 }); if (t > 5.2 && t < THROWS.A.start - .3) E.warDrum(t + .46, { gain: .14, pitch: .8, p: .3 }); }
  for (let t = at(10) + .1, i = 0; t < end(10); t += .92, i++) E.warDrum(t, { gain: .2, pitch: .72, p: -.3 });
  E.strings(0, end(1), ['D2', 'A2'], { gain: .03, a: .5 }); E.strings(at(6), end(6) - at(6), ['D2', 'Eb3'], { gain: .032, a: .5, trem: .2 }); E.strings(at(11), 27 - at(11), ['C2', 'G2', 'Db3'], { gain: .032, a: .5, trem: .25 });
  // the emerald in his palm again: two short high partials, as glass rings
  const ring = (t, g, to = master) => [2637, 3951, 5274].forEach((f, i) => { const o = ctx.createOscillator(), a = ctx.createGain(); o.frequency.value = f; a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g / (1 + i), t + .003); a.gain.exponentialRampToValueAtTime(.0001, t + .5 - .1 * i); o.connect(a).connect(to); o.start(t); o.stop(t + .55); });
  ring(TAG.blink, .035, limiter); ring(PERCHED.toss[1], .035); knock(PERCHED.toss[1], { f: 900, q: 2, len: .04, gain: .16 });

  // ------------------------------------------------------------------ the giants: feet, breath, the boulder's weight
  const seen = t => t >= at(2) - .4 && t < end(4);
  for (const l of play.steps) if (seen(l.t)) { const g = l.who === 'gor' ? 1.7 : .5, p = l.who === 'gor' ? -.1 : -.5; thud(l.t, { f: 95, len: .16, gain: 1.0 * g, p }); E.noise(l.t, .05, { f0: 150, type: 'bandpass', q: .8, gain: .6 * g, a: .004, r: .18, pink: true, p }); E.noise(l.t + .02, .06, { f0: 1500, type: 'bandpass', q: .8, gain: .1 * g, r: .16, pink: true, p }); }
  const growl = (t, len, g, p = -.05) => { E.noise(t, len * .7, { f0: 150, type: 'bandpass', q: 1.8, gain: g, a: .06, r: len * .45, pink: true, p }); E.noise(t, len * .6, { f0: 430, type: 'bandpass', q: 1.5, gain: g * .55, a: .05, r: len * .4, pink: true, p }); for (let k = 0; k < len; k += .034) E.noise(t + k, .008, { f0: 230 * rr(.9, 1.1), type: 'bandpass', q: 2, gain: g * .5 * Math.sin(Math.PI * Math.min(1, k / len + .1)), r: .022, pink: true, p }); };
  growl(3.32, .5, .5); growl(4.4, .7, .6); growl(LOAD.down - .95, .7, .7); growl(7.1, .45, .44); growl(7.6, .3, .3);
  for (let i = 0; i < 9; i++) E.noise(LOAD.down - .5 + i * .055, .02, { f0: rr(300, 700), type: 'bandpass', q: 1.2, gain: .12, r: .05, pink: true }); // stone over iron
  thud(LOAD.down, { f: 130, len: .2, gain: 1.3 }); knock(LOAD.down + .01, { f: 210, q: 5, len: .22, gain: .9 }); knock(LOAD.down + .09, { f: 150, q: 6, len: .3, gain: .45 });
  const creak = (t, len, g, p = 0, f = 190) => { for (let k = 0; k < len; k += rr(.018, .05)) E.noise(t + k, .006, { f0: f * (1 + .35 * k / len) * rr(.92, 1.08), type: 'bandpass', q: 9, gain: g * rr(.5, 1), r: .035, pink: true, p }); };
  creak(LOAD.down + .05, .7, .55); creak(3.9, .4, .16, .4); creak(THROWS.A.start - .48, .46, .8, .1, 230);

  // ------------------------------------------------------------------ the engines
  const engine = (thr, g, p) => {
    knock(thr.start, { f: 420, q: 3, len: .07, gain: .7 * g, p }); E.noise(thr.start, .02, { f0: 1900, type: 'bandpass', q: 1, gain: .4 * g, r: .05, p }); // the trigger
    E.noise(thr.start + .03, .1, { f0: 330, f1: 900, type: 'bandpass', q: .8, gain: .55 * g, a: thr.whip * .8, r: .12, pink: true, p }); for (let k = 0; k < .4; k += .021) E.noise(thr.start + k, .006, { f0: 520, type: 'bandpass', q: 4, gain: .16 * g, r: .02, pink: true, p }); // the beam through the air, the winch runs out
    E.ramHit(thr.stopAt, { gain: 1.0 * g, p }); knock(thr.stopAt, { f: 165, q: 5, len: .34, gain: 1.2 * g, p }); knock(thr.stopAt + .02, { f: 260, q: 7, len: .22, gain: .6 * g, p }); creak(thr.stopAt + .12, .8, .3 * g, p, 150); E.mail(thr.stopAt + .02, { gain: .3 * g, p, len: .3, n: 10 });
    E.noise(thr.release, .16, { f0: 700, f1: 420, type: 'bandpass', q: .7, gain: .55 * g, a: .03, r: .5, pink: true, p: p + .15 }); };
  engine(THROWS.A, 1.05, .05); engine(THROWS.B, .9, .3); engine(THROWS.C, .8, -.25); engine(THROWS.E, .35, -.35); engine(THROWS.D, .9, -.15);
  E.grunt(THROWS.A.start - .12, { gain: .55, pitch: .85, vowel: 'a', len: .3, p: .3 }); E.roar(THROWS.A.start - .1, .5, { gain: .16, voices: 6, pitch: .95, p: .3 }); // the captain's word
  E.grunt(THROWS.A.start - .3, { gain: .3, pitch: .8, vowel: 'o', len: .3, p: .1 }); E.roar(THROWS.A.stopAt + .15, .8, { gain: .22, voices: 12, vowel: 'a', pitch: .85 }); E.roar(THROWS.C.stopAt + .05, .8, { gain: .22, voices: 14, vowel: 'a', pitch: .82 }); E.roar(THROWS.D.stopAt + .1, 1.1, { gain: .17, voices: 14, vowel: 'a', pitch: .82, p: -.3 });
  /** A boulder comes: air torn wider and nearer until it strikes; it stops dead on the hit. */
  const comes = (t, len, g, p0, p1) => { const n = 6; for (let i = 0; i < n; i++) { const a = t - len + len * i / n, k = (i + 1) / n; E.noise(a, len / n * .6, { f0: 420 + 260 * k, type: 'bandpass', q: .9, gain: g * k * k, a: len / n * .7, r: i === n - 1 ? .03 : len / n * .8, pink: true, p: p0 + (p1 - p0) * k }); } };
  comes(HITS.west.t, .66, .7, .5, -.1); comes(HITS.balcony.t, .6, .85, -.7, 0); comes(THROWS.B.hit, .5, .35, .3, -.2); comes(HITS.cornice.t, .5, .25, 0, .2); comes(20.4, 1.4, .24, -.4, .3);

  // ------------------------------------------------------------------ stone: the strike, and every landing of the fall
  const crack = (t, g, p) => { E.ramHit(t, { gain: 1.15 * g, p }); E.noise(t, .012, { f0: 2300, type: 'bandpass', q: .7, gain: .8 * g, a: .001, r: .09, p }); E.noise(t, .05, { f0: 330, type: 'bandpass', q: .6, gain: 1.2 * g, a: .002, r: .3, pink: true, p }); E.noise(t + .03, .3, { f0: 900, f1: 600, type: 'bandpass', q: .6, gain: .5 * g, a: .02, r: .7, pink: true, p });
    for (let i = 0; i < 26; i++) { const d = .04 + 1.1 * E.rnd() ** 1.6; knock(t + d, { f: rr(260, 900), q: rr(1.6, 3.4), len: rr(.03, .08), gain: .34 * g * (1 - d / 1.5), p: p + rr(-.4, .4) }); } };
  E.explosionBass?.(HITS.west.t, { gain: .5 }); E.explosionBass?.(HITS.balcony.t, { gain: .55 });
  crack(HITS.west.t, 1.15, -.05); crack(HITS.balcony.t, 1.15, 0); crack(HITS.cornice.t, .32, .1); crack(THROWS.B.hit, .55, -.2); crack(THROWS.C.hit, .4, .35); crack(26.0, .45, -.5);
  const near = { west: 1.15, balcony: .95, cornice: 1.15 }, spread = { west: -.1, balcony: .05, cornice: .1 };
  for (const [k, b] of Object.entries(BRK)) { const ev = [...b.events].sort((x, y) => y.mass * y.speed - x.mass * x.speed).slice(0, 70);
    for (const e of ev) { if (e.t > 27) continue; const w = Math.min(1, Math.cbrt(e.mass) / 3.2) * Math.min(1, e.speed / 16), g = near[k] * (.12 + .95 * w) * (k === 'balcony' && e.t > end(11) ? .5 : 1), p = spread[k] + rr(-.45, .45); knock(e.t, { f: 700 - 480 * w + rr(-60, 60), q: 1.8, len: .05 + .12 * w, gain: .5 * g, p }); if (w > .3) { thud(e.t, { f: 120, len: .2, gain: 1.0 * g, p }); E.noise(e.t, .04, { f0: 260, type: 'bandpass', q: .6, gain: .7 * g, a: .003, r: .22, pink: true, p }); } }
    const last = Math.min(27, ev.length ? ev.reduce((m, e) => Math.max(m, e.t), 0) : b.t + 2); E.noise(b.t + .25, Math.max(.4, last - b.t - .5), { f0: 480, f1: 420, type: 'bandpass', q: .45, gain: .3 * near[k], a: .4, r: .7, pink: true, p: spread[k] }); } // the slide of all of it

  // ------------------------------------------------------------------ people: feet on paving and wordless cries, each where he is on the screen
  const cry = (t, g, pitch, p, vowel = 'a', len = .34) => { E.grunt(t, { gain: 1.25 * g, pitch, vowel, len, p }); E.roar(t, len, { gain: g * .28, voices: 6, vowel, pitch: 1.25 * pitch, p }); };
  const feet = (t0, t1, g, rate) => { for (const p of [-.45, .1, .5]) E.steps(t0 + rr(0, .12), t1, { rate: rate * rr(.92, 1.08), gain: g, p }); };
  feet(at(7) - .1, end(7) + .3, .22, 9); feet(at(8), end(8), .15, 7); feet(at(14), end(14), .18, 7); feet(at(15), 26.7, .12, 6);
  for (const [t, g, pi, p, vo, l] of [[15.22, .5, 1.3, -.3, 'a', .42], [15.5, .36, 1.45, .3, 'e', .3], [15.78, .42, 1.05, -.1, 'o', .36], [16.08, .48, 1.32, .4, 'a', .42], [16.45, .4, .95, -.4, 'a', .4], [16.95, .3, 1.25, .5, 'a', .3], [17.3, .34, .86, 0, 'o', .34], [18.0, .28, .9, 0, 'a', .26], [17.75, .26, 1.3, -.5, 'a', .3],
    [21.48, .42, 1.2, -.2, 'a', .26], [21.62, .4, 1.34, .2, 'e', .3], [23.45, .42, 1.25, .2, 'a', .36], [23.85, .34, 1.1, -.3, 'o', .3], [24.36, .6, 1.0, 0, 'a', .42], [24.95, .34, 1.3, .4, 'e', .3], [25.55, .3, .95, -.1, 'o', .3], [26.06, .42, 1.15, .1, 'a', .3], [26.45, .26, 1.0, .2, 'o', .24]]) cry(t, g, pi, p, vo, l);
  E.roar(at(7) - .1, end(8) - at(7), { gain: .15, voices: 16, vowel: 'a', pitch: 1.35, out: E.amb }); E.roar(at(11), 27 - at(11), { gain: .11, voices: 16, vowel: 'a', pitch: 1.35, out: E.amb });
  for (const [t, p] of [[16.9, -.2], [17.7, .3], [24.1, -.4], [25.5, 0], [25.75, -.1], [26.05, .1], [26.3, .2]]) E.mail(t, { gain: .24, p, len: .25, n: 9 }); // steel on the soldiers

  // ------------------------------------------------------------------ "Hmm." Twice. A shut mouth: a low buzzing voice through the nose
  const hmm = (t, { f = 112, to = 98, len = .3, gain = .8 } = {}) => {
    const g = ctx.createGain(), lid = ctx.createBiquadFilter(), voice = [ctx.createOscillator(), ctx.createOscillator()], mixr = ctx.createGain(); lid.type = 'lowpass'; lid.Q.value = .8; lid.frequency.setValueAtTime(2600, t); lid.frequency.exponentialRampToValueAtTime(900, t + .09); // the lips close after the h
    voice.forEach((o, i) => { o.type = 'sawtooth'; o.frequency.setValueAtTime(f * (i ? 1.006 : 1), t); o.frequency.linearRampToValueAtTime(f * 1.05, t + len * .3); o.frequency.linearRampToValueAtTime(to * (i ? 1.006 : 1), t + len); o.connect(mixr); o.start(t); o.stop(t + len + .1); }); mixr.gain.value = .5;
    for (const [fq, q, a] of [[255, 3.2, 1.5], [520, 4, .32], [1020, 7, .6], [2250, 8, .22]]) { const b = ctx.createBiquadFilter(), k = ctx.createGain(); b.type = 'bandpass'; b.frequency.value = fq; b.Q.value = q; k.gain.value = a; mixr.connect(b).connect(k).connect(lid); }
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + .035); g.gain.setValueAtTime(gain, t + len * .55); g.gain.exponentialRampToValueAtTime(.001, t + len + .06); lid.connect(g).connect(limiter);
    E.noise(t - .035, .03, { f0: 1100, type: 'bandpass', q: 1.2, gain: 2.2, a: .01, r: .03, pink: true }); // (through the closed bed: a breath and no more)
  };
  hmm(TAG.hmm[0], { f: 116, to: 106, len: .2, gain: .85 }); hmm(TAG.hmm[1], { f: 104, to: 88, len: .3, gain: .95 });
  return { buffer: await ctx.startRendering(), report: { silent: false, sweeps: E.sweeps, hmm: TAG.hmm } };
}
