// the quick check: the shots tile the clip, no two lines overlap, every take exists (node, no browser)
import { readFileSync, existsSync } from 'node:fs';
import { SHOTS, END, FRAMES, LINES, E, S, TAKE } from './timeline.js';
import { makeSound } from './sound.js';
const m = JSON.parse(readFileSync('public/cinema-broken-e2/audio/manifest.json', 'utf8')), problems = [];
SHOTS.forEach((s, i) => { const end = SHOTS[i + 1]?.at ?? END; if (end <= s.at) problems.push('shot ' + s.name + ' is empty'); });
if (Math.abs(SHOTS[0].at) > 1e-6 || Math.abs(FRAMES / 30 - END) > 1e-6) problems.push('the shots do not tile the clip');
LINES.forEach((l, i) => { const d = m[l.id]?.duration; if (!d) problems.push('no take ' + l.id); else { const next = LINES[i + 1]?.start ?? END; if (l.start + d > next + 1e-6) problems.push(l.id + ' runs into the next'); console.log(l.id, l.start, '->', (l.start + d).toFixed(2), 'take', d); } });
for (const c of makeSound()) { if (c.take && !existsSync(`public/cinema-broken-e2/sfx/${c.take}.wav`)) problems.push('no sfx ' + c.take); if ((c.at ?? c.from ?? 0) + (c.len ?? 0) > END + 1e-6) problems.push('cue past the end: ' + (c.take ?? c.recipe)); }
console.log('END', END, 'FRAMES', FRAMES, SHOTS.map(s => s.name + '@' + s.at).join(' '));
console.log(problems.length ? 'PROBLEMS: ' + problems.join('; ') : 'clean: shots tile, no lines overlap, every take exists');
