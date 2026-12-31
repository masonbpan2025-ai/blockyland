// Where an episode of The Age of Broken Blocks has its pages and its outputs, for the tools beside this file.
import { existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { clipId, inOrder } from '../../../../film/scripts/watch-story.mjs';
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
/** `2` -> { ep: outputs/broken-blocks/episode 2 - ..., page: n => the clip's page, clips: every clip with a Theater bundle (a clip taken out of the story keeps its old page), name: the joined movie's }. */
export function episode(n) {
  n = Number(n); const base = path.join(ROOT, 'outputs/broken-blocks'), dir = readdirSync(base).find(d => d.startsWith(`episode ${n} - `));
  if (!Number.isInteger(n) || !dir) throw new Error(`no episode ${n} in ${base}`);
  const pre = n === 1 ? 'broken-blocks-1-clip' : `broken-blocks-ep${n}-clip`, two = c => String(c).padStart(/[a-z]$/.test(c) ? 3 : 2, '0');
  const clips = readdirSync(ROOT).filter(f => f.startsWith(pre) && /^\d\d[a-z]?\.html$/.test(f.slice(pre.length))).map(f => clipId(f.slice(pre.length, -5))).filter(c => existsSync(path.join(base, dir, 'theater_mode_clips', `theater${c}`))).sort(inOrder);
  return { n, ep: path.join(base, dir), pre, two, page: c => `${pre}${two(c)}.html`, clips, name: `episode${n}-${dir.replace(/^episode \d+ - /, '').toLowerCase().replace(/[^a-z0-9]+/g, '-')}` };
}
/** '1-4' (12b and 12c too, in 10-14), '3,7,0' or 'all' (every clip in order, the opening last: it is baked from the others). */
export const clipList = (s, all) => !s || s === 'all' ? [...all.filter(c => c), ...all.filter(c => !c)] : s.split(',').flatMap(p => { if (!p.includes('-')) return [clipId(p)]; const [a, b] = p.split('-').map(Number); return [...Array.from({ length: b - a + 1 }, (_, i) => a + i), ...all.filter(c => typeof c === 'string' && parseInt(c) >= a && parseInt(c) <= b)].sort(inOrder); });
