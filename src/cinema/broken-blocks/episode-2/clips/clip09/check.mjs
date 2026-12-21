// the shots tile, the lines do not overlap, every take exists: node src/cinema/broken-blocks/episode-2/clips/clip09/check.mjs
import { readFileSync } from 'node:fs';
import { END, FRAMES, LINES, SHOTS, TAKE } from './timeline.js';
const len = { 'ha-pickle': TAKE.hp, 'ba-plea': TAKE.bp, 'ga-six': TAKE.gs, 'ha-father': TAKE.hf, 'ch-soup': TAKE.cs };
const man = JSON.parse(readFileSync('public/cinema-broken-e2/audio/manifest.json', 'utf8'));
let bad = 0;
console.log('END', END, 'FRAMES', FRAMES, SHOTS.map(s => `${s.name}@${s.at}`).join(' '));
LINES.forEach((l, i) => { const e = l.start + len[l.id]; console.log(l.id, l.start, '->', e.toFixed(2)); if (!man[l.id]) { console.log('NO TAKE', l.id); bad++; } else if (Math.abs(man[l.id].duration - len[l.id]) > .02) { console.log('TAKE LENGTH', l.id, man[l.id].duration); bad++; } if (e > END) { console.log('PAST END'); bad++; } const n = LINES[i + 1]; if (n && e > n.start) { console.log('OVERLAP', l.id, n.id); bad++; } });
console.log(bad ? 'PROBLEMS' : 'clean: shots tile, no lines overlap, every take exists');
