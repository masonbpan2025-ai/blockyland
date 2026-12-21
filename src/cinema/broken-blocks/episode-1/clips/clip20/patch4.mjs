import fs from 'node:fs';
const f = 'src/cinema/broken-blocks/episode-1/clips/clip20.js'; let s = fs.readFileSync(f, 'utf8'), miss = 0;
for (const [a, b] of [
  ["fixed('keep', [65.4, F + 1.5, -37.5], [68, F + 1.5, -34.6], 58, .04, S.hall1)", "fixed('keep', [65.6, F + 1.2, -36.4], [68, F + 1.55, -34.3], 56, .04, S.hall1)"],
  ["fixed('keep', [70.6, F + 1.6, -34.6], [68.5, DAIS + 1.0, -37.5], 38, .04, S.hall2)", "fixed('keep', [70.6, F + 1.2, -34.6], [68.5, DAIS + 1.0, -37.5], 38, .04, S.hall2)"],
  ["fixed('keep', [71.5, F + 1.6, -34.4], [67.6, F + 1.1, -36.8], 62, .03, S.hall3)", "fixed('keep', [71.5, F + 1.25, -34.4], [67.6, F + 1.1, -36.8], 62, .03, S.hall3)"],
  ["fixed('keep', [71.4, F + 1.5, -34.5], [68.5, F + 1.45, -36.85], 42, .04, S.summon)", "fixed('keep', [71.4, F + 1.25, -34.5], [68.5, F + 1.4, -36.85], 42, .04, S.summon)"],
  ["fixed('keep', [68.5, F + 1.6, -34.3], [66.6, F + 1.3, -36.2], 44, .04, S.scroll)", "fixed('keep', [69.4, F + 1.25, -36.2], [66.6, F + 1.35, -36.2], 40, .04, S.scroll)"],
  ["fixed('keep', [72.4, F + 1.4, -27.6], [68.2, F + 1.0, -31.2], 48, .03, S.ride)", "fixed('keep', [74.0, F + 2.2, -25.0], [68.2, F + 1.0, -31.5], 52, .03, S.ride)"],
  ["case 'summon': hallFigures(t, ['herald', 'ilian-stands', 'scribes']); break;", "case 'summon': hallFigures(t, ['ilian-stands', 'scribes']); break;"],
]) { if (!s.includes(a)) { console.log('MISSING ' + a.slice(0, 70)); miss++; } else s = s.replace(a, b); }
fs.writeFileSync(f, s); console.log(miss ? 'missing ' + miss : 'ok');
