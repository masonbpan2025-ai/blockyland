import fs from 'node:fs';
const f = 'src/cinema/broken-blocks/episode-1/clips/clip20.js'; let s = fs.readFileSync(f, 'utf8'), miss = 0;
for (const [a, b] of [
  ["fixed('keep', [71.3, F + 1.25, -36.7], [68.4, F + 1.4, -36.2], 44, .04, S.summon)", "fixed('keep', [71.4, F + 1.35, -35.0], [68.4, F + 1.2, -36.6], 62, .04, S.summon)"],
  ["case 'scroll': hallFigures(t, ['scribes', 'messengers', 'ilian-stands']); break;", "case 'scroll': hallFigures(t, ['scribes', 'messengers']); break;"],
  ["fixed('keep', [74.5, F + 1.5, -32.2], [68.2, F + 1.2, -31.6], 50, .03, S.ride)", "fixed('keep', [63.0, F + 1.7, -27.6], [68.0, F + 1.1, -31.8], 52, .03, S.ride)"],
]) { if (!s.includes(a)) { console.log('MISSING ' + a.slice(0, 70)); miss++; } else s = s.replace(a, b); }
fs.writeFileSync(f, s); console.log(miss ? 'missing ' + miss : 'ok');
