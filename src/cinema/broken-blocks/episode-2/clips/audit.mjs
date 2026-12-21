import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const root = process.cwd(), clips = root + '/src/cinema/broken-blocks/episode-2/clips';
const { LINES } = await import(pathToFileURL(clips + '/voices.js').href);
const man = JSON.parse(readFileSync(root + '/public/cinema-broken-e2/audio/manifest.json', 'utf8'));
const missing = [], standin = [];
for (const l of LINES) { if (!man[l.id]) missing.push(l.id + ' (clip ' + l.clip + ')'); else if (/placeholder/.test(man[l.id].hash ?? '')) standin.push(l.id + ' (clip ' + l.clip + ')'); }
console.log('lines', LINES.length, 'missing', missing, 'stand-in', standin);
// clips use a timeline id (ID(...) with PH) too: list ids with -ph still in manifest and check whether any clip file still names them
const files = []; for (const f of readdirSync(clips)) { if (/^clip\d+\.js$/.test(f)) files.push(clips + '/' + f); } 
for (const d of readdirSync(clips)) if (/^clip\d+$/.test(d)) for (const f of readdirSync(clips + '/' + d)) if (/\.(js|mjs)$/.test(f)) files.push(clips + '/' + d + '/' + f);
for (const f of ['sound.js', 'common.js']) files.push(clips + '/' + f);
const sfxDir = root + '/public/cinema-broken-e2/sfx', have = new Set(readdirSync(sfxDir).map(f => f.replace(/\.(wav|mp3)$/, '')));
const used = new Map();
for (const f of files) { const s = readFileSync(f, 'utf8'); for (const m of s.matchAll(/['"`](sfx-[A-Za-z0-9_-]+)['"`]/g)) { (used.get(m[1]) ?? used.set(m[1], new Set()).get(m[1])).add(f.replace(clips + '/', '')); } }
const nomatch = [...used].filter(([k]) => !have.has(k));
console.log('sfx names used', used.size, 'missing files:', nomatch.map(([k, v]) => k + ' <- ' + [...v].join(',')));
const ph = Object.keys(man).filter(k => /-ph$/.test(k)); console.log('-ph in manifest (kept):', ph);
