import fs from 'node:fs';
const f = 'src/cinema/broken-blocks/episode-1/clips/clip20.js'; let s = fs.readFileSync(f, 'utf8'), miss = 0;
for (const [a, b] of [
  ["case 'summon': hallFigures(t, ['ilian-stands', 'scribes']); break;", "case 'summon': hallFigures(t, ['ilian-stands']); break;"],
  ["fixed('keep', [71.4, F + 1.25, -34.5], [68.5, F + 1.4, -36.85], 42, .04, S.summon)", "fixed('keep', [71.3, F + 1.25, -36.7], [68.4, F + 1.4, -36.2], 44, .04, S.summon)"],
  ["fixed('keep', [69.4, F + 1.25, -36.2], [66.6, F + 1.35, -36.2], 40, .04, S.scroll)", "fixed('keep', [69.8, F + 1.3, -36.0], [66.6, F + 1.35, -36.2], 58, .04, S.scroll)"],
  ["fixed('keep', [74.0, F + 2.2, -25.0], [68.2, F + 1.0, -31.5], 52, .03, S.ride)", "fixed('keep', [74.5, F + 1.5, -32.2], [68.2, F + 1.2, -31.6], 50, .03, S.ride)"],
]) { if (!s.includes(a)) { console.log('MISSING ' + a.slice(0, 70)); miss++; } else s = s.replace(a, b); }
fs.writeFileSync(f, s); console.log(miss ? 'missing ' + miss : 'ok');
