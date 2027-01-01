// The page's benchmark, run from the command line: every entry in turns on the same path at a held render scale.
//   node src/shaders/showcase/bench.mjs --page=<build folder> [--entries=none,lightweight,fable:low,fable:medium] [--scenes=village,lake]
//     [--pack=game] [--size=1920x1080] [--rounds=4] [--count=45] [--json=<file>]
import { writeFileSync } from 'node:fs';
import { arg, openShowcase, gpuName } from './openPage.mjs';

const { browser, page, problems } = await openShowcase({ page: arg('page', 'outputs/shader-showcase'), label: 'shader benchmark' }), found = [];
try {
  const name = await gpuName(page); console.log('drawn by', name); if (/swiftshader|basic render|llvmpipe/i.test(name)) throw new Error('this is a software renderer: its times mean nothing');
  const [width, height] = arg('size', '1920x1080').split('x').map(Number);
  for (const scene of arg('scenes', 'village').split(',')) {
    const r = await page.evaluate(o => window.showcase.bench(o), { scene, pack: arg('pack', 'game'), width, height, rounds: Number(arg('rounds', 4)), count: Number(arg('count', 45)), entries: arg('entries')?.split(',') }); found.push(r);
    console.log(`\n${scene}, ${r.pack}, ${width}x${height}, ${r.timer ? 'GPU timer' : 'NO GPU TIMER: read-back times'}`); console.log('entry               GPU ms   95%    against lightweight (rounds)   frame ms');
    for (const w of r.rows) console.log(`${w.entry.padEnd(18)} ${w.ms.toFixed(2).padStart(7)} ${w.slow.toFixed(2).padStart(6)}   ${w.ratio.toFixed(2)} (${w.low.toFixed(2)}-${w.high.toFixed(2)})`.padEnd(66), w.frame.toFixed(1), w.fault ? '  DOES NOT COUNT: graphics errors, part of the picture was not drawn' : '');
  }
  if (arg('json')) writeFileSync(arg('json'), JSON.stringify(found, null, 1));
} finally { await browser.close(); }
console.log(problems.length ? `PROBLEMS\n${[...new Set(problems)].join('\n')}` : 'no errors on the page'); console.log('ALL DONE'); process.exit(0);
