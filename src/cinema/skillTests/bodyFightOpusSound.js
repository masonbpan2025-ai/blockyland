// The body-fight skill test, tag opus: its soundtrack, laid on the film's own list of blows (bodyFightOpusStory.js HITS).
// Everything is synthesized by epicSound.js; nothing of the reference's sound is used. A blow is three things in 60 ms: the
// air before it (a sleeve, a trouser leg), the crack of the contact, the weight behind it; then the breath it knocks out.
// Broken tiles are many small ringing chips over a dull core, and go on falling. Under it a low held chord and a drum that
// follows the fight: it drops out while they stand apart and when he is thrown. How heavy a blow sounds goes by its grade
// (0-4), the same one that sizes its shock wave, the shudder and the lens's jolt: a tap of a flurry is skin and sleeve only,
// a heavy one has the low thump and the air it pushes away, the few heaviest a drum under them.
import { createEpicSound } from '../epicSound.js';
import { STRIDE, RATE, BAKE_FPS } from '../cineBodyFightOpus.js';

export async function soundtrackOf({ story, SHOTS, HITS, MV, filmOf }) {
  const SR = 48000, ctx = new OfflineAudioContext(2, Math.ceil(SR * story.duration), SR), E = createEpicSound(ctx, { seed: 88 }), at = f => filmOf(f), rr = E.rr;
  const smack = (t, g, p, bright = 1) => { // skin and cloth struck: a hard leading edge, a short mid slap
    E.noise(t, .004, { f0: 2300 * bright, type: 'bandpass', q: .7, gain: g * .75, a: .001, r: .028, p });
    E.noise(t, .012, { f0: 760 * bright, type: 'bandpass', q: .8, gain: g * .95, a: .001, r: .07, p, pink: true });
    E.noise(t + .002, .02, { f0: 330, type: 'bandpass', q: .9, gain: g * .9, a: .001, r: .1, p, pink: true });
  };
  const wave = (t, g, p) => { E.noise(t + .004, .03, { f0: 210, f1: 90, type: 'lowpass', gain: g, a: .003, r: .2, p, pink: true }); E.noise(t + .02, .05, { f0: 1100, f1: 500, type: 'bandpass', q: .5, gain: g * .3, a: .02, r: .14, p, pink: true }); }; // the air pushed out from it
  const weight = (t, g, p) => E.membrane(t, 74 * rr(.94, 1.06), [[1, 1, .13], [1.59, .5, .09], [2.14, .3, .07]], { gain: g, out: E.sfx, p, strike: 900, sag: .01 });
  const knock = (t, { f = 340, q = 2.5, len = .07, gain = .3, p = 0 }) => E.noise(t, .003, { f0: f * rr(.95, 1.05), type: 'bandpass', q, gain, a: .001, r: len, p, pink: true }); // something hard under the skin: bone, a tile
  const fallen = (t, g, p) => { E.noise(t, .016, { f0: 150, type: 'bandpass', q: .8, gain: g * 1.5, a: .002, r: .2, p, pink: true }); E.noise(t, .06, { f0: 500, type: 'lowpass', gain: g * .5, r: .2, p, pink: true }); for (let i = 0; i < 4; i++) E.noise(t + .02 + E.rnd() * .15, .004, { f0: rr(400, 900), type: 'lowpass', gain: g * .25, r: .04, p, pink: true }); }; // a body on stone, in cloth, no armour
  const cloth = (t, g, p, len = .13) => { E.noise(t, len * .5, { f0: 1700, type: 'bandpass', q: .5, gain: g * .5, a: len * .35, r: len * .5, p, pink: true }); E.noise(t + len * .45, .004, { f0: 2600, type: 'bandpass', q: .8, gain: g * .5, a: .001, r: .03, p }); };
  const whoosh = (t, g, p, big) => { E.swish(t - (big ? .15 : .085), { gain: g, len: big ? .24 : .13, pitch: big ? .62 : 1.05, p }); cloth(t - (big ? .12 : .06), g * .5, p, big ? .2 : .1); };
  const breath = (t, who, g, len = .2, out = true) => { const k = who === 'N' ? .82 : 1.22, p = who === 'N' ? .2 : -.2; E.grunt(t, { gain: g, pitch: k, vowel: out ? 'a' : 'o', len, p }); if (out) E.noise(t + .02, len * .4, { f0: 1500 * k, type: 'bandpass', q: .7, gain: g * .28, a: .02, r: len * .6, p, pink: true }); };
  const chip = (t, g, p) => { const f = rr(2100, 5200); E.noise(t, .002, { f0: f, type: 'bandpass', q: 9, gain: g, a: .001, r: rr(.02, .07), p }); };
  const tiles = (t, g, p, n, span) => { E.noise(t, .03, { f0: 3100, type: 'bandpass', q: .7, gain: g * .8, a: .001, r: .12, p }); E.noise(t, .05, { f0: 900, type: 'bandpass', q: .8, gain: g * .9, a: .001, r: .16, p, pink: true }); knock(t, { f: 260, q: 1.4, len: .2, gain: g * 1.1, p }); for (let i = 0; i < n; i++) { const u = E.rnd() ** 1.7; chip(t + .02 + u * span, g * rr(.12, .4) * (1 - u * .7), p + rr(-.4, .4)); } };

  // the hall: air moving in it, a lamp's hum, drops of water far off
  E.wind(0, story.duration, { gain: .035, high: .7 }); E.noise(0, story.duration, { f0: 118, type: 'bandpass', q: 9, gain: .02, a: .5, r: .5, out: E.amb, pink: true });
  for (let t = .7; t < story.duration; t += rr(2.2, 5)) E.noise(t, .003, { f0: rr(1500, 2300), type: 'bandpass', q: 14, gain: .05, a: .001, r: .06, out: E.amb, p: rr(-.8, .8) });

  // the blows
  HITS.forEach((h, i) => {
    const t = h.t, p = h.by === 'S' ? -.18 : .18, foot = h.limb.endsWith('f'), G = h.grade, pow = [.12, .3, .6, .95, 1.3][G], took = h.by === 'S' ? 'N' : 'S', s = h.sound ?? (h.kind === 'guard' ? 'block' : h.kind === 'head' ? 'crack' : 'body');
    if (h.limb !== 'head' && s !== 'wall' && !s.startsWith('fall')) whoosh(t, (foot ? .24 : .13) + .1 * pow, p, foot || G > 3);
    if (G > 1 && !['wall', 'burst', 'fallbig'].includes(s)) wave(t, [0, 0, .1, .26, .44][G], p); if (G > 3 && !['wall', 'finish', 'burst'].includes(s)) E.warDrum(t, { gain: .34, pitch: .74 });
    if (h.by === 'S' ? i % 2 === 0 : i % 3 !== 1) if (pow > .3 && t > 1) breath(t - .07, h.by, .07 + .05 * pow, .16);
    if (s === 'block') { smack(t, .42 + .14 * pow, p, .8); knock(t, { f: 420, q: 1.6, len: .05, gain: .26 + .1 * pow, p }); E.noise(t, .01, { f0: 190, type: 'bandpass', q: .8, gain: .4, a: .001, r: .07, p, pink: true }); if (G > 1) weight(t, .1 + .3 * pow, p); }
    else if (s === 'slap') { smack(t, .45, p, 1.25); }
    else if (s === 'body' || s === 'knee') { smack(t, .34 + .24 * pow, p, .72); weight(t, .3 + .3 * pow, p); cloth(t, .2, p, .09); if (pow > .55) breath(t + .035, took, .12 + .07 * pow, .24, false); }
    else if (s === 'kick') { smack(t, .4 + .2 * pow, p, .85); weight(t, .34 + .28 * pow, p); if (pow > .5) breath(t + .04, took, .15, .26, false); }
    else if (s === 'crack') { smack(t, .5 + .24 * pow, p, 1.12); knock(t + .001, { f: 940, q: 1.8, len: .05, gain: .3 + .16 * pow, p }); weight(t, .4 + .3 * pow, p); breath(t + .03, took, .14 + .06 * pow, .28, false); }
    else if (s === 'catch') { smack(t, .5, p, 1.3); weight(t, .3, p); cloth(t + .01, .3, p, .12); }
    else if (s === 'finish') { smack(t, .95, p, 1.05); knock(t, { f: 820, q: 1.6, len: .08, gain: .55, p }); weight(t, .95, 0); E.warDrum(t, { gain: .55, pitch: .66 }); breath(t + .05, took, .24, .34, false); }
    else if (s === 'stone') { smack(t, .4, p, .7); tiles(t, .4, p, 14, .7); weight(t, .4, p); }
    else if (s === 'burst') { smack(t, .4, p, .6); tiles(t, .8, .1, 46, 1.5); weight(t, .7, p); }
    else if (s === 'wall') { tiles(t, .95, .25, 90, 2.4); weight(t, 1, .2); E.warDrum(t, { gain: .55, pitch: .6 }); breath(t + .03, 'N', .24, .36, false); for (const d of [.18, .34, .55, .8, 1.1]) tiles(t + d, .16, .25, 9, .5); }
    else if (s === 'fall' || s === 'thud') { fallen(t, s === 'fall' ? .4 : .22, p); weight(t, .25, p); }
    else if (s === 'fallbig') { fallen(t, .7, 0); weight(t, .8, 0); breath(t + .04, 'N', .24, .4, false); }
  });
  // his flight: the air past him; then his back and heels along the floor, slowing
  const fly = at(1400); E.swish(fly, { gain: .3, len: 1.5, pitch: .5 }); cloth(fly + .1, .25, 0, .4); cloth(fly + .7, .22, 0, .4);
  E.noise(at(1446), 1.0, { f0: 620, f1: 420, type: 'bandpass', q: .7, gain: .22, a: .02, r: .45, pink: true }); E.noise(at(1446), .8, { f0: 1700, type: 'bandpass', q: .6, gain: .09, a: .02, r: .5, pink: true });
  // the slide down the broken wall
  E.noise(at(697), .5, { f0: 820, type: 'bandpass', q: .7, gain: .12, a: .06, r: .2, pink: true, p: .2 });
  // feet: a sole set down each 0.62 m a body travels, on worn stone
  for (const s of SHOTS) { const b = MV[s.take]; for (const k of ['N', 'S']) { if (s.hide?.includes(k) || ['39', '40', '41', '42', '20', '21', '18'].includes(s.id)) continue; let run = 0; for (let f = s.from + .6; f < s.to; f += RATE / BAKE_FPS) { const i = Math.round((f - b.from) / RATE * BAKE_FPS) * STRIDE, j = i - STRIDE; if (j < 0) continue; run += Math.hypot(b[k][i] - b[k][j], b[k][i + 2] - b[k][j + 2]); if (run > .55) { run = 0; const t = s.t0 + (f - s.from) / RATE, g = rr(.07, .12), p = k === 'S' ? -.2 : .2; E.noise(t, .004, { f0: 520, type: 'bandpass', q: .8, gain: g * 1.4, a: .001, r: .05, p, pink: true }); E.noise(t + .006, .02, { f0: 2400, type: 'bandpass', q: .7, gain: g * .5, a: .004, r: .04, p, pink: true }); } } } }
  // breath where they stand: hers slow through the nose, his ragged; at the end his alone
  for (const [f, who, g, len] of [[6, 'S', .05, .5], [26, 'S', .05, .5], [324, 'S', .1, .34], [338, 'S', .08, .34], [462, 'N', .09, .4], [474, 'N', .08, .36], [566, 'S', .07, .4], [580, 'S', .08, .4], [590, 'N', .2, .4], [612, 'S', .1, .24], [668, 'N', .1, .3], [718, 'N', .13, .4], [731, 'N', .12, .4], [744, 'N', .13, .36], [1000, 'N', .14, .4], [1012, 'S', .1, .3], [1036, 'S', .12, .3], [1052, 'S', .1, .34], [1070, 'S', .1, .34], [1088, 'S', .16, .4], [1100, 'S', .2, .4], [1202, 'N', .13, .34], [1312, 'S', .12, .3], [1370, 'N', .14, .34], [1484, 'N', .13, .4], [1496, 'N', .12, .46], [1531, 'N', .12, .44], [1542, 'N', .13, .4], [1552, 'N', .1, .5]]) breath(at(f), who, g, len);
  // the music: a held low chord that tightens, a hand drum under the exchanges, nothing under the throw but the air
  const quiet = at(320), again = at(600), thrown = at(1395.4), end = story.duration;
  E.strings(0, at(67), ['D2', 'A2'], { gain: .05 }); E.strings(at(67), at(259) - at(67), ['D2', 'A2', 'Eb3'], { gain: .036, trem: .2 }); E.strings(at(259), quiet - at(259) + .6, ['Bb1', 'F2', 'D3'], { gain: .042, trem: .2 });
  E.strings(quiet + .3, again - quiet - .3, ['D2', 'A2'], { gain: .06 }); E.strings(again, at(692.8) - again, ['C2', 'G2', 'Eb3'], { gain: .036, trem: .2 }); E.strings(at(714), at(782) - at(714), ['C2', 'G2'], { gain: .05 });
  E.strings(at(782), at(967) - at(782), ['D2', 'A2', 'F3'], { gain: .036, trem: .2 }); E.strings(at(967), at(1104) - at(967), ['Eb2', 'Bb2', 'G3'], { gain: .036, trem: .25 }); E.strings(at(1104), at(1320) - at(1104), ['D2', 'A2', 'F3'], { gain: .038, trem: .2 }); E.strings(at(1320), thrown - at(1320), ['Bb1', 'F2', 'D3'], { gain: .046, trem: .3 });
  E.strings(at(1446), end - at(1446), ['D2', 'A2', 'D3'], { gain: .05 });
  const beat = 60 / 138; // (a pulse a little faster than the blows, so they fall across it)
  for (const [a, b, lift] of [[at(67), quiet, 1], [again, at(692), 1], [at(782), at(1020), .9], [at(1104), thrown - .05, 1.15]]) for (let t = a, n = 0; t < b; t += beat / 2, n++) { const m = n % 8; if (m === 0 || m === 3 || m === 6) E.warDrum(t, { gain: (m === 0 ? .2 : .13) * lift, pitch: m === 0 ? .82 : 1.05, p: m === 0 ? 0 : .25 }); else if (m !== 1) E.fieldDrum(t, { gain: .035 * lift, p: -.3 }); }
  E.timpani(at(589), 'D2', { gain: .3, roll: .4 }); E.timpani(at(1031.5), 'D2', { gain: .22 }); E.timpani(at(1446), 'D2', { gain: .34 }); E.timpani(at(1530), 'D2', { gain: .2 });
  const buffer = await ctx.startRendering();
  // the few loudest blows are rounded off under full scale (nothing under 0.7 is touched)
  for (let c = 0; c < buffer.numberOfChannels; c++) { const x = buffer.getChannelData(c); for (let i = 0; i < x.length; i++) { const a = Math.abs(x[i]); if (a > .7) x[i] = Math.sign(x[i]) * (.7 + .18 * Math.tanh((a - .7) / .18)); } }
  return { buffer, report: { silent: false, sweeps: E.sweeps } };
}
