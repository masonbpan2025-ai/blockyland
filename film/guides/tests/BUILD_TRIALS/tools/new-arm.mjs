// BUILD_TRIALS: make an arm (film/guides/tests/BUILD_TRIALS/PLAN.md section 5, HARNESS_API.md).
//   node film/guides/tests/BUILD_TRIALS/tools/new-arm.mjs <arm> [--force]
// Writes, without touching any other page or module:
//   src/cinema/skillTests/trials/<arm>/shots/R01.js .. R12.js   12 stub shots: a still wide lens, nothing posed
//   src/cinema/skillTests/trials/<arm>/reel.js                  the arm's entry: the harness with its 12 shots
//   skilltest-trial-<arm>.html                                   the page (film/scripts/build-theater.mjs builds its bundle)
//   outputs/build-trials/<arm>/log.json                          the lead's log of agents, models, tokens and times (a template)
// An existing shot file is kept unless --force.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { REEL } from '../../../../../src/cinema/skillTests/trials/harness/reel.js';

const arm = process.argv[2], force = process.argv.includes('--force');
if (!arm || !/^[a-z0-9][a-z0-9-]*$/i.test(arm)) { console.error('usage: node film/guides/tests/BUILD_TRIALS/tools/new-arm.mjs <arm> [--force]   (arm: letters, digits, -)'); process.exit(2); }
const ROOT = path.resolve(import.meta.dirname, '../../../../..'), dir = path.join(ROOT, 'src/cinema/skillTests/trials', arm), shots = path.join(dir, 'shots');
mkdirSync(shots, { recursive: true });
const wrote = [];
const put = (file, text, keep = false) => { if (keep && existsSync(file) && !force) return; writeFileSync(file, text); wrote.push(path.relative(ROOT, file).split(path.sep).join('/')); };
for (const r of REEL) {
  put(path.join(shots, `${r.id}.js`), `// ${r.id} · plan ${r.plan.map(p => '`' + p + '`').join(' + ')} · ${r.frames} frames · ${r.kind} (model: ${r.model}).
// A STUB made by tools/new-arm.mjs: a still wide lens, nothing posed. Replace it with the shot of BENCH_ANNOTATED.md's
// block for ${r.plan.join(' and ')}, written to film/guides/tests/BUILD_TRIALS/HARNESS_API.md.
export default {
  id: '${r.id}',
  figs: [],
  big: true,
  cam(ctx) { return { pos: ctx.v(-60, ctx.GY + 40, 70), look: ctx.v(-8, ctx.GY + 1, 20), fov: 46, roll: 0 }; },
  pose() {},
  faces: [],
};
`, true);
}
const ids = REEL.map(r => r.id);
put(path.join(dir, 'reel.js'), `// The BUILD_TRIALS reel of arm "${arm}" (made by film/guides/tests/BUILD_TRIALS/tools/new-arm.mjs): the frozen harness with
// this arm's twelve shot modules. Do not edit: write the shots in ./shots/.
import { runReel } from '../harness/film.js';
${ids.map(id => `import ${id} from './shots/${id}.js';`).join('\n')}

await runReel({ arm: '${arm}', shots: [${ids.join(', ')}] });
`);
put(path.join(ROOT, `skilltest-trial-${arm}.html`), `<!doctype html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>BUILD_TRIALS · ${arm} · The Hammer and Anvil reel · Blockyland</title><link rel="stylesheet" href="/src/cinema/filmPreview.css"></head><body><main><header><div><a href="./movies.html">← Movies</a><h1>BUILD_TRIALS · <small>arm ${arm}: the 12-shot benchmark reel of The Hammer and Anvil, built on the frozen harness (film/guides/tests/BUILD_TRIALS)</small></h1></div><span>16.7 s · <a href="?theater">Theater mode</a></span></header><div id="stage"><p>Playing the battle forward…</p></div><div class="controls"><button id="play" disabled>Play film</button><button id="restart" disabled>Restart</button><input id="seek" aria-label="Film position" type="range" min="0" max="16.7" step=".0333" value="0"><span id="time">0:00 / 0:17</span></div><footer><span id="shot">Twelve shots of film/guides/tests/ARMY_RUSH_BATTLE/ANNOTATED_STORY.md, each at its own moment of the battle (BENCH_STORY.md).</span><span>film/guides/tests/BUILD_TRIALS/BENCH_ANNOTATED.md</span></footer></main><script type="module" src="/src/cinema/skillTests/trials/${arm}/reel.js"></script></body></html>
`);
const out = path.join(ROOT, 'outputs/build-trials', arm); mkdirSync(out, { recursive: true });
put(path.join(out, 'log.json'), JSON.stringify({ arm, note: 'the lead fills this in (score.mjs reads it): one row per agent; start and end as ISO times; tokens from the completion notice (in/out when known, else total)', started: null, finished: null, queueMinutes: null, interventions: 0,
  agents: [{ role: 'builder', model: 'opus|sonnet|haiku|fable', effort: 'xhigh', start: null, end: null, tokens: { in: null, out: null, total: null }, shots: [] }] }, null, 2) + '\n', true);
console.log(`arm ${arm}: wrote\n  ${wrote.join('\n  ') || '(nothing new: every shot file kept; --force to overwrite)'}`);
console.log(`next: node film/guides/tests/BUILD_TRIALS/tools/probe.mjs ${arm}   then   bash film/guides/tests/BUILD_TRIALS/tools/cycle.sh ${arm}`);
