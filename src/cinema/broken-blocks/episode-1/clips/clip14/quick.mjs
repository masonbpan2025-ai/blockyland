import { SHOTS, LINES, END, FRAMES } from './timeline.js';
import fs from 'fs';
const m = JSON.parse(fs.readFileSync('public/cinema-broken-g4/audio/manifest.json', 'utf8'));
let at = 0, bad = 0;
for (const s of SHOTS) { if (Math.abs(s.at - at) > 1e-6) { console.log('GAP/OVERLAP at', s.name, s.at, at); bad++; } at = s.end; }
console.log('shots end', at, 'END', END, 'FRAMES', FRAMES);
let prev = 0;
for (const l of LINES) { const d = m[l.id]?.duration; if (!d) { console.log('NO TAKE', l.id); bad++; continue; } if (l.start < prev) { console.log('OVERLAP', l.id); bad++; } prev = l.start + d; console.log(l.id, l.start, '->', (l.start + d).toFixed(2)); }
console.log(bad ? 'PROBLEMS' : 'quick check clean');
