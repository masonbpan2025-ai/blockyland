import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactPilot } from '../../../cineCompact.js';
import FILES from '../../../../../outputs/broken-blocks/episode 3 - The First Hegemon/trailer/c0.js';
import { E, END, FPS, FRAMES, LINES, LOGO, S, SHOTS } from './clip00/timeline-trailer.js';
import { loadFootage, wordCard } from './clip00/footage.js';
import { makeSets } from './clip00/sets.js';
import { MIX, SOUND, trailerMix } from './clip00/score.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 0, the first half of the trailer (NOTES B-21, 2026-12-21; the user: "study it carefully to understand how a trailer (basically a cold opening) is made, how the pace of the camera should be, and re-make the cold open part (clip0 and
// clip1)"): the Blocky Studio logo as it was, then footage: frames of the finished clips 2-24 by the edit list clip00/trailer.js, drawn by clip00/capture.mjs and shown full-frame here. The hooks of 2026-12-17 are kept as clip00-hooks.js.
const { stage, logo, empty } = await makeSets(LOGO);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const story = { id: 'broken-blocks-3-clip00', title: '破碎方块纪元', englishTitle: 'The First Hegemon · The Trailer', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0, subsEndAtCut: true, posterTime: S.haldor + .2, duration: END, fps: FPS, lines: LINES, labels: [] };
const director = await createDirector({ story, stage, cast: [], audioDir: null });
const film = await loadFootage(FILES, SHOTS, FPS);

const inLogo = t => clamp(t - S.logo, 0, LOGO);
const behind = () => empty(true);
const directors = { logo: t => { empty(false); logo.update(inLogo(t)); }, black: behind, film: behind, card: behind };
const LENS = { focus: 12.0, aperture: .015 }, SHUT = { focus: 12.0, aperture: 0 };
const shots = SHOTS.map(s => ({ at: s.at, name: s.name, scene: s.scene, cam: s.scene === 'logo' ? t => logo.cameraAt(inLogo(t)) : () => logo.cameraAt(LOGO), lens: s.scene === 'logo' ? LENS : SHUT }));
const shotAt = t => SHOTS.findLast(s => t >= s.at - 1e-6) ?? SHOTS[0];
function overlay(ink, t) {
  const s = shotAt(t);
  if (s.kind === 'film') film.draw(ink, s, t); else if (s.kind === 'card') wordCard(ink, s.en, s.zh, (t - s.at) * FPS / s.frames); else if (s.kind === 'black') { ink.fillStyle = '#000'; ink.fillRect(0, 0, 1280, 720); }
}
await director.mount({ shots, directors, reset: () => logo.update(0), light: site => { if (site === 'logo') logo.lightStage(); }, grade: () => 'none', soundtrack: (opts = {}) => trailerMix(0, opts), wavBase64, overlay });
Object.assign(window.pilot, { cast: [], fps: FPS, sound: SOUND, times: E, shotsList: SHOTS, compact: compactPilot(), debug: { stage, logo, film, T } });
