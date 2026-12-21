// the shots tile, the lines do not overlap, every take exists: node src/cinema/broken-blocks/episode-2/clips/clip11/check.mjs
import { readFileSync } from 'node:fs';
import { END, FRAMES, LINES, SHOTS, TAKE } from './timeline.js';
const len = { 'co-ask': TAKE.ca, 'lu-answer1': TAKE.a1, 'co-shake1': TAKE.s1, 'lu-answer2': TAKE.a2, 'co-shake2': TAKE.s2, 'lu-answer3': TAKE.a3, 'co-nod': TAKE.nod };
const man = JSON.parse(readFileSync('public/cinema-broken-e2/audio/manifest.json', 'utf8'));
let bad = 0, prev = 0;
console.log('END', END, 'FRAMES', FRAMES, SHOTS.map(s => `${s.name}@${s.at}`).join(' '));
LINES.forEach(l => { const e = l.start + len[l.id]; console.log(l.id, l.start, '->', e.toFixed(2), 'gap', (l.start - prev).toFixed(2)); if (!man[l.id]) { console.log('NO TAKE', l.id); bad++; } else if (Math.abs(man[l.id].duration - len[l.id]) > .02) { console.log('TAKE LENGTH', l.id, man[l.id].duration); bad++; } if (l.start < prev) { console.log('OVERLAP', l.id); bad++; } prev = e; });
if (prev > END) { console.log('LINE PAST THE END'); bad++; }
console.log(bad ? 'PROBLEMS' : 'clean: shots tile, no lines overlap, every take exists');
