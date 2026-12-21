// quick check: shots tile, no lines overlap, every take exists. node src/cinema/broken-blocks/episode-2/clips/clip08/check.mjs
import { readFileSync, existsSync } from 'node:fs';
import { SHOTS, END, FRAMES, LINES, TAKE, S0 } from './timeline.js';
const man = JSON.parse(readFileSync('public/cinema-broken-e2/audio/manifest.json', 'utf8')), take = man.takes ?? man;
console.log('END', END, 'FRAMES', FRAMES, SHOTS.map(s => `${s.name}@${s.at.toFixed(2)}`).join(' '), 'S0', S0.toFixed(2));
let bad = 0;
SHOTS.forEach((s, i) => { if (i && Math.abs(s.at - (SHOTS[i - 1].at + SHOTS[i - 1].frames / 30)) > 1e-6) { console.log('GAP at', s.name); bad++; } });
const len = { 'ja-tea': TAKE.ja, 'ha-jam': TAKE.hj };
LINES.forEach((l, i) => { const end = l.start + len[l.id]; if (!existsSync(`public/cinema-broken-e2/audio/${l.id}.wav`) || !take[l.id]) { console.log('MISSING', l.id); bad++; } const n = LINES[i + 1];
  if (end > END) { console.log('PAST END', l.id, end); bad++; } if (n && end > n.start) { console.log('OVERLAP', l.id, 'ends', end.toFixed(2), n.id, 'starts', n.start); bad++; } });
console.log(bad ? `${bad} problem(s)` : 'clean: shots tile, no lines overlap, every take exists');
