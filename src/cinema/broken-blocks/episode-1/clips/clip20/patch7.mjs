import fs from 'node:fs';
const f = 'src/cinema/broken-blocks/episode-1/clips/clip20.js'; let s = fs.readFileSync(f, 'utf8'), miss = 0;
for (const [a, b] of [
  ["G.point(ilian, { side: 'L', at: DOOR, hold: 34, turn: -.06 })", "G.point(ilian, { side: 'L', at: DOOR(), hold: 34, turn: -.06 })"],
  ["fixed('keep', [63.0, F + 1.7, -27.6], [68.0, F + 1.1, -31.8], 52, .03, S.ride)", "fixed('keep', [60.8, F + 2.0, -26.4], [67.8, F + 1.2, -31.5], 40, .03, S.ride)"],
]) { if (!s.includes(a)) { console.log('MISSING ' + a.slice(0, 70)); miss++; } else s = s.replace(a, b); }
fs.writeFileSync(f, s); console.log(miss ? 'missing ' + miss : 'ok');
