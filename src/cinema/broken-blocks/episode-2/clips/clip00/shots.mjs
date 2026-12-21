// Lists each clip's shots (name@start) and lines (id@start) from its timeline.js, for picking clip 0's hooks:
//   node src/cinema/broken-blocks/episode-2/clips/clip00/shots.mjs 5,7,13
import { pathToFileURL } from 'node:url';
import path from 'node:path';
const here = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1'));
for (const n of (process.argv[2] ?? '').split(',').filter(Boolean)) {
  const nn = String(n).padStart(2, '0');
  try {
    const m = await import(pathToFileURL(path.join(here, '..', `clip${nn}`, 'timeline.js')).href);
    const shots = (m.SHOTS ?? []).map(s => `${s.name}@${(+s.at).toFixed(2)}`).join(' ');
    const lines = (m.LINES ?? []).map(l => `${l.id}@${(+l.start).toFixed(2)}`).join(' ');
    console.log(`clip ${nn} END ${(+m.END).toFixed(2)} | ${shots} | LINES ${lines}`);
  } catch (e) { console.log(`clip ${nn}: ${e.message.slice(0, 160)}`); }
}
