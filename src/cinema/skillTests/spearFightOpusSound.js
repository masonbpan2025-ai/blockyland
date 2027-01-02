// The sound of the SPEAR_FIGHT test, build "opus": air, wood, steel, cloth, feet, breath and a drum, every cue hung on the
// fight's own list of what happens (spearFightOpusEvents.js), so the sound follows when a move is changed. Nothing is
// recorded and nothing is the reference's: it is all made by the films' sound kit (epicSound.js) out of noise and drums.
// Its own module, so that it can be mixed and measured without the film (film/guides/tests/SPEAR_FIGHT/opus/sound.mjs).
import { createEpicSound } from '../epicSound.js';

/** How loud each stem goes into the desk: the fight in front, the drum under it. */
const STEMS = { air: 12, hit: 10, feet: 5, breath: 7, drum: .8, room: 5 };

/** The whole mix. `only`: the names of the stems to keep ('air', 'hit', 'feet', 'breath', 'drum', 'room'), for measuring. */
export async function mixSound({ fight, duration, T0, only = null }) {
  const SR = 48000, ctx = new OfflineAudioContext(2, Math.ceil(SR * duration), SR);
  // the desk: every stem into one bus, held together by a slow compressor, the peaks by a fast one
  const bus = ctx.createGain(), glue = ctx.createDynamicsCompressor(), lid = ctx.createDynamicsCompressor(), out = ctx.createGain();
  bus.gain.value = 1; glue.threshold.value = -26; glue.ratio.value = 3.5; glue.knee.value = 12; glue.attack.value = .004; glue.release.value = .16;
  lid.threshold.value = -5; lid.ratio.value = 20; lid.knee.value = 0; lid.attack.value = .0008; lid.release.value = .06; out.gain.value = .82;
  bus.connect(glue).connect(lid).connect(out).connect(ctx.destination);
  // a kit for each stem. Its calls are kept and made as the mix reaches them (every node costs time for the whole of a
  // render once it is connected, sounding or not), in the order of their times
  const cues = [], kits = [], kit = (name, seed) => {
    const g = ctx.createGain(); g.gain.value = only && !only.includes(name) ? 0 : STEMS[name]; g.connect(bus);
    const E = Object.create(createEpicSound(ctx, { seed, master: g })); kits.push(E);
    // two of the kit's own foley strokes it keeps to itself, made of its noise the same way: a mass struck, and wood that rings for a moment
    E.thud = (t, { f = 180, len = .12, gain = .4, p = 0 } = {}) => E.noise(t, .003, { f0: Math.max(450, f * 2.6), type: 'bandpass', q: .9, gain: gain * 1.4, a: .001, r: Math.min(.07, len * .5), p, pink: true });
    E.knock = (t, { f = 340, q = 2.5, len = .07, gain = .3, p = 0 } = {}) => E.noise(t, .003, { f0: f * E.rr(.95, 1.05), type: 'bandpass', q, gain: gain * 2.5, a: .001, r: len, p, pink: true });
    return new Proxy({}, { get: (_, k) => (t, ...rest) => { if (!only || only.includes(name)) cues.push([Math.max(0, t), () => E[k](Math.max(0, t), ...rest)]); } });
  };
  const air = kit('air', 89), hit = kit('hit', 97), feet = kit('feet', 101), breath = kit('breath', 103), drum = kit('drum', 107), room = kit('room', 109);
  const at = s => s - T0, side = p => Math.max(-.6, Math.min(.6, ((p[0] ?? 0) < -6.5 ? (p[0] + 11) : (p[0] ?? 0)) * .13)), r = i => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
  room.wind(0, duration, { gain: .03 });
  // the shaft and the blade through the air: a long pole is low, a blade is thin and high; no louder than it is fast
  let lastP = -1, lastW = -1;
  for (const [i, s] of fight.swings.entries()) {
    const k = Math.min(1, s.speed / 45), pole = s.who === 'P'; if (k < .22) continue;
    if (pole ? s.t - lastP < .075 : s.t - lastW < .09) continue; if (pole) lastP = s.t; else lastW = s.t;
    const len = pole ? .2 - .06 * k : .13; air.swish(Math.max(0, s.t - len * .55), { gain: (pole ? .30 : .13) * k ** 1.2, len, pitch: pole ? .62 + .3 * k : 1.35 + .3 * k, p: side(s.at) });
    if (pole && k > .4) { air.noise(Math.max(0, s.t - .02), .05, { f0: 5200 + 900 * r(i), type: 'bandpass', q: .8, gain: .028 * k, a: .02, r: .09, p: side(s.at), pink: true }); } // (the tassel's rustle after it)
  }
  // the pick-up: the butt off its board, the shaft out of the rack
  hit.knock(at(91.17), { f: 300, len: .06, gain: .22, p: .25 }); hit.knock(at(91.26), { f: 420, len: .05, gain: .14, p: .25 }); hit.noise(at(91.16), .16, { f0: 900, f1: 1500, type: 'bandpass', q: 1.2, gain: .07, a: .02, r: .1, pink: true, p: .25 });
  // contacts: an edge on wood knocks and bites; steel on the head rings; both at a smash
  for (const c of fight.contacts) {
    const k = Math.min(1, .35 + c.speed / 45), p = side(c.at);
    if (c.onHead) { hit.swordClash(c.t, { gain: .40 * k, heavy: 1 + .5 * k, p }); hit.knock(c.t, { f: 260, len: .06, gain: .22 * k, p }); }
    else { hit.knock(c.t, { f: 380 + 120 * r(c.t), q: 3, len: .06, gain: .50 * k, p }); hit.knock(c.t + .002, { f: 860, q: 4, len: .035, gain: .24 * k, p }); hit.thud(c.t, { f: 210, len: .07, gain: .30 * k, p }); hit.swordClash(c.t, { gain: .13 * k, heavy: .75, p }); }
    if (c.speed > 28) drum.warDrum(c.t, { gain: .22 * k, pitch: 1.05, p });
  }
  // the pin: the blade creeping along the shaft, the table's boards under him
  for (let t = at(115.4), i = 0; t < at(117.45); t += .13 + .16 * r(i), i++) { hit.noise(t, .05 + .06 * r(i + 9), { f0: 2100 + 1300 * r(i + 3), type: 'bandpass', q: 3, gain: .035 + .03 * r(i + 5), a: .02, r: .05, pink: true, p: -.1 }); if (i % 3 === 0) hit.knock(t + .03, { f: 170 + 60 * r(i), len: .08, gain: .10, p: -.15 }); }
  for (const m of fight.marks) {
    if (m.what === 'kick') { hit.thud(m.t, { f: 150, len: .14, gain: .55, p: -.1 }); hit.noise(m.t, .02, { f0: 700, type: 'bandpass', q: .8, gain: .14, r: .06, pink: true, p: -.1 }); drum.warDrum(m.t, { gain: .5, pitch: .75 }); }
    if (m.what === 'onTable') { hit.shieldHit(m.t, { gain: .45, p: -.2 }); hit.knock(m.t + .05, { f: 190, len: .12, gain: .3, p: -.2 }); hit.knock(m.t + .13, { f: 240, len: .08, gain: .16, p: -.2 }); }
    if (m.what === 'slide' || m.what === 'knee') hit.noise(m.t, .14, { f0: 900, f1: 600, type: 'bandpass', q: .7, gain: .10, a: .03, r: .1, pink: true, p: -.2 });
    if (m.what === 'fall') { hit.thud(m.t, { f: 130, len: .16, gain: .5, p: -.3 }); hit.noise(m.t, .05, { f0: 480, type: 'bandpass', q: .8, gain: .12, r: .12, pink: true, p: -.3 }); hit.knock(m.t + .1, { f: 260, len: .05, gain: .12, p: -.3 }); }
    if (m.what === 'grab') { hit.knock(m.t, { f: 330, len: .04, gain: .14 }); hit.noise(m.t, .03, { f0: 1200, type: 'bandpass', q: .8, gain: .08, r: .05, pink: true }); }
    if (m.what === 'cut') { hit.swordClash(m.t, { gain: .22, heavy: .8 }); for (let i = 0; i < 5; i++) hit.knock(m.t + i * .006, { f: 700 + 900 * r(i + m.t), q: 2.4, len: .05, gain: .34, p: .1 * (i - 2) }); hit.noise(m.t, .02, { f0: 2600, type: 'bandpass', q: .7, gain: .34, r: .09, pink: true }); hit.thud(m.t, { f: 230, len: .08, gain: .34 }); }
    if (m.what === 'break') { // the crack, the boards, the legs, and everything coming to rest
      hit.shieldHit(m.t, { gain: .9, breaks: true, p: -.15 }); hit.thud(m.t, { f: 95, len: .3, gain: .8, p: -.15 }); drum.warDrum(m.t, { gain: .7, pitch: .6 }); hit.noise(m.t, .06, { f0: 2400, f1: 900, type: 'bandpass', q: .7, gain: .55, r: .25, pink: true, p: -.15 });
      for (let i = 0; i < 22; i++) { const d = .06 + 1.1 * r(i + 20) ** 1.6; hit.knock(m.t + d, { f: 180 + 520 * r(i + 40), q: 2.4, len: .05 + .05 * r(i), gain: .34 * (1 - d * .7) * (.5 + .5 * r(i + 60)), p: -.15 + .7 * (r(i + 80) - .5) }); }
      for (let i = 0; i < 14; i++) hit.noise(m.t + .05 + 1.2 * r(i + 100), .004, { f0: 1200 + 2600 * r(i + 120), type: 'bandpass', q: 2, gain: .10 * r(i + 140), r: .03, pink: true, p: .8 * (r(i + 160) - .5) });
    }
  }
  // feet: a soft sole on stone; a landing is a body's weight
  let step = -1;
  for (const s of [...fight.steps].sort((a, b) => a.t - b.t)) {
    const inside = false, hard = Math.min(1, s.high / .9), p = side(s.at); if (s.t - step < .035 && hard < .3) continue; step = s.t;
    if (hard > .3) { feet.thud(s.t, { f: inside ? 140 : 170, len: .12, gain: .34 * hard, p }); feet.noise(s.t, .04, { f0: 520, type: 'bandpass', q: .8, gain: .14 * hard, r: .09, pink: true, p }); }
    else { const g = .05 + .10 * Math.min(1, s.far * 1.2); feet.noise(s.t, .008, { f0: inside ? 420 : 760, type: 'bandpass', q: .9, gain: g * 1.7, a: .001, r: .045, pink: true, p }); if (inside) feet.knock(s.t, { f: 190, len: .05, gain: g * .8, p }); else feet.noise(s.t + .012, .05, { f0: 2300, type: 'bandpass', q: .8, gain: g * .35, a: .01, r: .05, pink: true, p }); }
  }
  // breath and effort: hers high and short, his low
  for (const g of fight.voices) breath.grunt(g.t, { gain: .30 * g.loud, pitch: g.who === 'P' ? 1.35 : .82, len: g.len, vowel: g.vowel, p: g.who === 'P' ? .12 : -.12 });
  // drums under it, no tune: a small one that runs with the exchange and stops when they are apart, a low one at each turn of the fight
  const pulse = (a, b, gap, gain) => { for (let t = at(a), i = 0; t < at(b); t += gap, i++) drum.fieldDrum(t, { gain: gain * (i % 4 === 0 ? 1.25 : i % 2 ? .6 : .85), p: .18 * (i % 2 ? 1 : -1) }); };
  drum.warDrum(at(90.05), { gain: .3, pitch: .85 }); drum.warDrum(at(92.38), { gain: .34, pitch: .9 }); drum.warDrum(at(95.4), { gain: .3, pitch: .8 });
  pulse(95.6, 101.4, .1755, .055); pulse(102.2, 104.9, .1755, .06); pulse(105.3, 109.5, .1755, .055); pulse(109.7, 111.9, .1755, .065); pulse(112.1, 114.9, .1755, .07); pulse(119.5, 122.0, .1755, .07); pulse(123.2, 124.8, .117, .08);
  for (const t of [101.4, 103.92, 105.27, 110.6, 111.98, 117.6, 119.46, 122.05]) drum.warDrum(at(t), { gain: .32, pitch: .8 });
  drum.strings(at(115.2), 2.3, ['D2', 'A2', 'Eb3'], { gain: .045, a: .4, r: .4, trem: .3 }); drum.strings(at(122.1), 1.0, ['D2', 'Ab2'], { gain: .04, a: .3, r: .3, trem: .3 });
  cues.sort((a, b) => a[0] - b[0]);
  const STEP = 1536 / SR * 8; let n = 0; const upTo = t => { while (n < cues.length && cues[n][0] < t) cues[n++][1](); };
  upTo(STEP * 2); for (let k = 1; k * STEP < duration; k++) ctx.suspend(k * STEP).then(() => { upTo((k + 2) * STEP); ctx.resume(); });
  return { buffer: await ctx.startRendering(), report: { silent: false, sweeps: kits.flatMap(k => k.sweeps) } };
}
