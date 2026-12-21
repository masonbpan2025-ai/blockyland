// Episode 4's mix: episode 1's mixClip (its recipes, its levels), reading the episode's own folder. Episode 1's recipes fetch from public/cinema-broken-g4/;
// for the length of one mix the page's fetch asks public/cinema-broken-e4/ for the same path, so no file of episode 1 changes (the opt-in is here, not there).
import { mixClip as mixEp1 } from '../../episode-1/clips/sound.js';
export { RECIPES, SR } from '../../episode-1/clips/sound.js';
export async function mixClip(opts) {
  const real = globalThis.fetch;
  globalThis.fetch = (u, ...a) => real(typeof u === 'string' ? u.replace('cinema-broken-g4/', 'cinema-broken-e4/') : u, ...a);
  try { return await mixEp1(opts); } finally { globalThis.fetch = real; }
}

// (2026-12-18, clip 4) Episode 4's own recipe: a corps of war drums, each drum's strikes from the list its drummer's arms are keyed by (DRUMMING.md §7:
// never a drum sound placed by typing a time a second time), with cineDrum.playDrums's loudness and pitch (power^1.6; a weak stroke a little flat).
// Each drum's stroke is epicSound's warDrum (the kit's own: its skin's modes, the stick's crack, the hide's slap), rendered once per drum and played at
// every strike: scheduled stroke by stroke, the warDrum's resonators all stay alive in an offline render, and a clip of 200 strokes took 385 s to mix
// (clip 3's mix: 17 s). { drums: [{ strikes, pitch, pan, gain }], gain (dB), until, what, meaningful }
import { createEpicSound } from '../../../epicSound.js';
import { RECIPES as R_EP1 } from '../../episode-1/clips/sound.js';
R_EP1.drumCorps = async (M, c) => {
  const ctx = M.ctx, sr = ctx.sampleRate, g = 10 ** ((c.gain ?? 0) / 20), all = [], LEAD = .01;
  for (const [k, d] of c.drums.entries()) {
    const off = new OfflineAudioContext(2, Math.ceil(sr * 1.6), sr), E = createEpicSound(off, { seed: 31 + k, master: off.destination }); E.hall?.disconnect?.();
    E.warDrum(LEAD, { gain: 1, pitch: d.pitch ?? 1.2, p: 0 });
    const hit = await off.startRendering(), pan = ctx.createStereoPanner(); pan.pan.value = d.pan ?? 0; pan.connect(M.stems.story);
    for (const s of d.strikes) {
      if (s.t >= (c.until ?? Infinity) || s.t < LEAD) continue;
      const w = Math.min(1.5, Math.max(.1, s.power)), src = ctx.createBufferSource(), gg = ctx.createGain();
      src.buffer = hit; src.playbackRate.value = .94 + .06 * Math.min(1, w); gg.gain.value = (d.gain ?? .3) * g * Math.pow(w, 1.6);
      src.connect(gg).connect(pan); src.start(s.t - LEAD); all.push(s.t);
    }
  }
  if (all.length) M.cues.push({ from: Math.min(...all), to: Math.min(c.until ?? Infinity, Math.max(...all) + .3), what: c.what });
};
