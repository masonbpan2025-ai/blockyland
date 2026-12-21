// quick check: shots tile, no lines overlap, every take exists. node src/cinema/broken-blocks/episode-2/clips/clip02/check.mjs
import { readFileSync, existsSync } from 'node:fs';
import { SHOTS, END, FRAMES, LINES, TAKE } from './timeline.js';
const man = JSON.parse(readFileSync('public/cinema-broken-e2/audio/manifest.json', 'utf8')), take = man.takes ?? man;
console.log('END', END, 'FRAMES', FRAMES, SHOTS.map(s => `${s.name}@${s.at}`).join(' '));
let bad = 0;
SHOTS.forEach((s, i) => { if (i && Math.abs(s.at - (SHOTS[i - 1].at + SHOTS[i - 1].frames / 30)) > 1e-6) { console.log('GAP at', s.name); bad++; } });
const len = { 'ba-whisper': TAKE.ba, 'ga-whisper': TAKE.ga, 'xa-decree': TAKE.xa };
LINES.forEach((l, i) => { const end = l.start + len[l.id]; if (!existsSync(`public/cinema-broken-e2/audio/${l.id}.wav`) || !take[l.id]) { console.log('MISSING', l.id); bad++; } const n = LINES[i + 1]; if (n && end > n.start) { console.log('OVERLAP', l.id, end, n.start); bad++; } if (end > END) { console.log('PAST END', l.id); bad++; } console.log(l.id, l.start, '->', +end.toFixed(2)); });
console.log(bad ? `${bad} problem(s)` : 'clean: shots tile, no lines overlap, every take exists');
