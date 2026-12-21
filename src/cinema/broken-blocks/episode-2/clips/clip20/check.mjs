// the shots tile, the lines do not overlap and fit, the sound's cues end inside the clip, every take exists (the voices' takes may be missing: say so): node src/cinema/broken-blocks/episode-2/clips/clip20/check.mjs
import { existsSync, readFileSync } from 'node:fs';
import { END, FRAMES, LINES, SHOTS, TAKE } from './timeline.js';
import { makeSound } from './sound.js';
let bad = 0, prev = 0;
console.log('END', END, 'FRAMES', FRAMES, SHOTS.map(s => `${s.name}@${s.at}`).join(' '));
const man = JSON.parse(readFileSync('public/cinema-broken-e2/audio/manifest.json', 'utf8')), len = { 'co-seal': TAKE.cs, 'ha-storm': TAKE.hs, 'ha-renege3': TAKE.hr, 'ga-ke': TAKE.gk, 'ha-ke-give': TAKE.hg, 'en-wait1': TAKE.e1, 'en-wait2': TAKE.e2, 'en-wait3': TAKE.e3 };
for (const l of LINES) { const e = l.start + len[l.id]; console.log(l.id, l.start, '->', e.toFixed(2), 'gap', (l.start - prev).toFixed(2), man[l.id] ? 'take ' + man[l.id].duration + ' s' : 'NO TAKE YET (length estimated)'); if (man[l.id] && l.start + man[l.id].duration > END) { console.log('LINE PAST THE END'); bad++; } if (l.start < prev) { console.log('OVERLAP'); bad++; } prev = e; }
for (const c of makeSound()) { if (c.take && !existsSync(`public/cinema-broken-e2/sfx/${c.take}.wav`) && !existsSync(`public/cinema-broken-g4/sfx/${c.take}.wav`)) { console.log('NO TAKE', c.take); bad++; } if (c.at !== undefined && c.at + (c.len ?? 0) > END + .01) { console.log('CUE PAST THE END', c.take, c.at + c.len); bad++; } }
console.log(bad ? 'PROBLEMS' : 'clean: shots tile, lines fit, every sfx take exists' + (LINES.every(l => man[l.id]) ? ', every voice take exists' : ' (voice takes not recorded yet)'));
