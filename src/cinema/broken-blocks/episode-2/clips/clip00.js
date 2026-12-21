import * as T from 'three';
import { createStage, meshWorld } from '../../../claudeStage.js';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { buildStudioFloor, createBlockStudioLogo, studioLogoSoundtrack } from '../../../cineStudioLogo.js';
import { mixClip } from './sound.js';
import { E, END, FPS, FRAMES, HOOKS, LINES, LOGO, S, SHOTS } from './clip00/timeline.js';
import { MIX, makeSound } from './clip00/sound.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 0 of episode 2 (the opening; PLAN.md section 4 row 0, STORY.md Prologue, R15), built last (2026-12-14), the speed process, on episode 1's clip 0 (B-64):
// 1. the Blocky Studio logo, 4.0 s, exactly as its skill's test builds and plays it (skillTests/blockStudioLogoFilm.js: its floor, logo, light, lens and soundtrack);
// 2. the hooks: each a run of its source clip's own frames at that clip's own times, baked from the clip's current Theater bundle by clip00/hooks.mjs and shown over
//    the picture (episode 2's clips are top-level pages, so they cannot be imported into one page as episode 1's were); their sound is the sources' own stems (clip00/sound.js);
// 3. the title card over black. Nothing in the picture is made new: the hooks are the clips' own frames.
const stage = await createStage({ seed: 309, chunks: 2, cine: true });
buildStudioFloor(stage, { gy: 3, radius: 18 });
meshWorld(stage, { surfaces: { pbr: true } });
const logo = await createBlockStudioLogo(stage, { origin: [0, 3, 0], duration: LOGO });
logo.lightStage();

// ------------------------------------------------------------------ the hooks' frames (in the bundle: hooks/<name>/NNN.jpg, put there by hooks.mjs)
// Run from the repo (the Vite dev server: scripts/render-film.mjs, a preview) there is no ./hooks/ beside the page, so the frames are read where hooks.mjs
// bakes them (the lead, 2026-12-14: the first render of clips 0-4 drew every hook as its "not baked" card). The Theater bundle is a Vite build: ./hooks/.
const HOOK_DIR = import.meta.env?.DEV ? '/outputs/broken-blocks/episode%202%20-%20Honor%20the%20Emperor/build-critic/clip00/hooks/' : './hooks/';
const frames = new Map(HOOKS.map(h => [h.name, Array.from({ length: h.frames }, (_, i) => { const img = new Image(); img.src = `${HOOK_DIR}${h.name}/${String(i).padStart(3, '0')}.jpg`; return img; })]));
await Promise.all([...frames.values()].flat().map(img => (img.complete ? null : new Promise(done => { img.onload = img.onerror = done; }))));
const missing = [...frames].filter(([, list]) => list.some(img => !img.naturalWidth)).map(([name]) => name);
if (missing.length) console.warn(`clip 0: hook frames missing for ${missing.join(', ')} (bake them: clip00/hooks.mjs)`);
const hookAt = t => HOOKS.findLast(h => t >= S[h.name] - 1e-6);

// ------------------------------------------------------------------ the story: the words the hooks keep are subtitled; their voices are in the hooks' sound, so the lines bring no take
const story = { id: 'broken-blocks-2-clip00', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'Honor the Emperor · The Opening', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.hit + .5, duration: END, fps: FPS, labels: [], lines: LINES.map(({ len, ...line }) => line),
  draftManifest: Object.fromEntries(LINES.map(l => [l.id, { duration: l.len, envelope: [] }])) };
const director = await createDirector({ story, stage, cast: [], audioDir: 'cinema-broken-e2' });

// ------------------------------------------------------------------ the shots: the logo's own lens; under the hooks and the card the logo holds its last frame (covered)
const LENS = { focus: 12.0, aperture: 0.015 };
const shots = SHOTS.map(s => ({ ...s, cam: s.name === 'logo' ? t => logo.cameraAt(t - S.logo) : () => logo.cameraAt(LOGO), lens: LENS }));
const directors = { logo: t => logo.update(t - S.logo), hooks: () => logo.update(LOGO) };

// ------------------------------------------------------------------ the picture over the 3D: the hook's frame, then black and the title card
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
function overlay(ink, t) {
  if (t < S.ride - 1e-6) return;                                         // the logo
  if (t < S.title - 1e-6) {
    const h = hookAt(t), list = frames.get(h.name), img = list[clamp(Math.floor((t - S[h.name]) * FPS + 1e-4), 0, list.length - 1)];
    if (img?.naturalWidth) { ink.drawImage(img, 0, 0, 1280, 720); return; }
    ink.fillStyle = '#000'; ink.fillRect(0, 0, 1280, 720); ink.fillStyle = '#8a8a8a'; ink.font = '20px Georgia'; ink.textAlign = 'center';
    ink.fillText(`(hook "${h.name}": clip ${h.clip} from ${h.from.toFixed(2)} s, not baked: run clip00/hooks.mjs)`, 640, 360); return;
  }
  ink.fillStyle = '#000'; ink.fillRect(0, 0, 1280, 720);
  const k = clamp(Math.min((t - E.CARD) / .6, (E.CARD + E.CARD_LEN - t) / .5)); if (k <= 0) return;
  ink.save(); ink.globalAlpha = k; ink.textAlign = 'center'; ink.textBaseline = 'alphabetic'; ink.fillStyle = '#f3e7c8'; ink.shadowColor = 'rgba(0,0,0,.6)'; ink.shadowBlur = 6;
  const SER = (px, it = false) => `${it ? 'italic ' : ''}${px}px Georgia, "Times New Roman", serif`, CJK = px => `${px}px "Microsoft YaHei", "PingFang SC", sans-serif`;
  ink.font = SER(64, true); ink.fillText('The Age of Broken Blocks', 640, 290);
  ink.font = SER(30); ink.fillText('Episode 2 · Honor the Emperor, Repel the Raiders', 640, 350);
  ink.font = CJK(34); ink.fillText('破碎方块纪元 · 第二集 · 尊王攘夷', 640, 418);
  ink.font = SER(22); ink.fillText('Based on real history of ancient China', 640, 480); ink.font = CJK(20); ink.fillText('取材自中国古代的真实历史', 640, 514);
  ink.restore();
}

// ------------------------------------------------------------------ the sound: the mix (the bed, the CLANG), the logo's own soundtrack, the hooks' own stems
const SOUND = makeSound();
async function wavAt(url, rate) { try { const r = await fetch(url); if (!r.ok) return null; return await new OfflineAudioContext(2, 1, rate).decodeAudioData(await r.arrayBuffer()); } catch { return null; } }
function addInto(out, src) { for (let c = 0; c < out.numberOfChannels; c++) { const o = out.getChannelData(c), s = src.getChannelData(Math.min(c, src.numberOfChannels - 1)); for (let i = 0; i < s.length && i < o.length; i++) o[i] += s[i]; } }
const soundtrack = async (opts = {}) => {
  const out = await mixClip({ frames: FRAMES, fps: FPS, lines: [], sound: SOUND, seed: 100, ...MIX, ...opts }), b = out.buffer, only = opts.only;
  if (!only || only.includes('story')) addInto(b, (await studioLogoSoundtrack(LOGO)).buffer);   // (the skill's own soundtrack, over the logo's 4 s and its 0.25 s tail)
  for (const k of ['voice', 'story', 'amb']) if (!only || only.includes(k)) {
    const w = await wavAt(`${HOOK_DIR}hooks-${k}.wav`, b.sampleRate);
    if (w) addInto(b, w); else console.warn(`clip 0: no ${HOOK_DIR}hooks-${k}.wav (bake it: clip00/hooks.mjs)`);
  }
  if (!only) { let peak = 0; for (let c = 0; c < b.numberOfChannels; c++) for (const v of b.getChannelData(c)) peak = Math.max(peak, Math.abs(v));
    if (peak > .89) for (let c = 0; c < b.numberOfChannels; c++) { const d = b.getChannelData(c), g = .89 / peak; for (let i = 0; i < d.length; i++) d[i] *= g; } }   // (summed after the mix's own ceiling: kept under -1 dBFS)
  return out;
};
await director.mount({ shots, directors, reset: () => logo.update(0), light: () => logo.lightStage(), grade: () => 'none', soundtrack, wavBase64, overlay });
Object.assign(window.pilot, { fps: FPS, sound: SOUND, times: E, shotsList: SHOTS, THREE: T, debug: { stage, logo, HOOKS, missing } });
