// The drumming skill test without a browser (film/guides/DRUMMING.md): the film's own performance and lenses
// (src/cinema/skillTests/drummingMoves.js) played by plain box figures.
//   node film/scripts/acting-strip.mjs film/guides/tests/DRUMMING/study.mjs [name,name...] --out=<dir>
// Studies: one for each shot through its own lens, every second frame (s00 ... s16); one drummer's stroke at every
// frame from the side and from the front (stroke_side, stroke_front, fast_side); the warden's from the side
// (great_side); the third drum from the front (third_front).
// `node film/guides/tests/DRUMMING/study.mjs` by itself runs the check (cineDrum.js auditDrumming) on the whole film
// and on the "before" stretch, and prints how far apart the corps' strikes are in each act.
import * as T from 'three';
import { pathToFileURL } from 'node:url';
import { poseFigure } from '../../../../src/cinema/ironFigure.js';
import * as DR from '../../../../src/cinema/cineDrum.js';
import { createDrumMoves } from '../../../../src/cinema/skillTests/drummingMoves.js';
import { AT, BEATS } from '../../../../src/cinema/skillTests/drummingStory.js';
import { boxFigure } from '../../../scripts/acting-strip-lib.mjs';

const GY = 3;
const corps = [boxFigure({ name: 'oswin', tall: 1.02, wide: .54, torso: '#6a7a5a' }), boxFigure({ name: 'hetta', tall: .95, torso: '#8a7a9a' }), boxFigure({ name: 'dunn', tall: 1.05, wide: .56, torso: '#9a8a6a' }), boxFigure({ name: 'rook', tall: .98, torso: '#7a8a9a' })];
const lord = boxFigure({ name: 'aldous', tall: 1.1, wide: .56, torso: '#5a5a7a' });
const pose = (fig, w, t, q = {}) => { fig.visible = true; poseFigure(fig, { x: w.x, z: w.z, yaw: w.yaw, y: q.y ?? GY, ...q, stride: 0 }); };
export const moves = createDrumMoves({ corps, lord }, { GY, pose });
const things = [...moves.drums, moves.great, moves.cover, moves.mallet];
const figures = [...corps, lord, ...things];
const at = t => { moves.all(t); for (const o of figures) o.updateMatrixWorld(true); };
const side = (m, d = 3.2, h = 1.15) => () => ({ pos: [m.x + d, GY + h, m.z - .5], look: [m.x, GY + h, m.z - .5], fov: 40 });
const front = (m, d = 3.4, h = 1.2) => () => ({ pos: [m.x, GY + h, m.z - d], look: [m.x, GY + h, m.z], fov: 40 });
const M = moves.marks;
export const studies = [
  ...moves.shots.map((s, i) => ({ name: 's' + String(i).padStart(2, '0'), from: s.at, to: (moves.shots[i + 1]?.at ?? AT.end) - 1 / 30, step: 6 / 30, pose: at, figures, camera: t => s.cam(t), ground: GY, cols: 6, w: 426, h: 240 })),
  { name: 'stroke_side', from: 1.0, to: 1.5, step: 1 / 30, pose: at, figures: [corps[1], moves.drums[1]], camera: side(M.corps[1]), ground: GY, cols: 8 },
  { name: 'stroke_front', from: 1.0, to: 1.5, step: 1 / 30, pose: at, figures: [corps[1], moves.drums[1]], camera: front(M.corps[1]), ground: GY, cols: 8 },
  { name: 'fast_side', from: 17.0, to: 17.5, step: 1 / 30, pose: at, figures: [corps[0], moves.drums[0]], camera: side(M.corps[0], 3.2), ground: GY, cols: 8 },
  { name: 'third_front', from: AT.third + .3, to: AT.third + 3.3, step: 2 / 30, pose: at, figures, camera: () => ({ pos: [0, GY + 1.4, -7.5], look: [0, GY + 1.2, .6], fov: 44 }), ground: GY, cols: 9, w: 480 },
  { name: 'great_side', from: AT.rip + .2, to: AT.great + 1.8, step: 2 / 30, pose: at, figures: [lord, moves.great, moves.cover, moves.mallet], camera: () => ({ pos: [4.2, GY + 1.5, M.lord.z - .9], look: [0, GY + 1.4, M.lord.z - .9], fov: 44 }), ground: GY, cols: 9 },
];

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const show = (title, found) => { const kinds = {}; for (const f of found) (kinds[f.kind] ??= []).push(f); console.log(`${title}: ${found.length ? Object.entries(kinds).map(([k, l]) => `${k} ${l.length}`).join(', ') : 'nothing to name'}`); for (const l of Object.values(kinds)) for (const f of l.slice(0, 4)) console.log(`    ${f.t.toFixed(2)} s  ${f.text}`); };
  show('the film', moves.check());
  show('the "before"', moves.check({ before: true }));
  const within = (a, b) => moves.lists.map(l => l.filter(s => s.t >= a - .05 && s.t < b + .3));
  for (const [name, sec] of [['the march', BEATS.march], ['doubled', BEATS.double], ['the first drum', BEATS.first], ['the second drum', BEATS.second], ['the third drum', BEATS.third], ['the answer', BEATS.answer]]) {
    const sp = DR.timingSpread(within(sec.from, sec.to)), n = within(sec.from, sec.to).map(l => l.length), pw = within(sec.from, sec.to).flat();
    console.log(`${name.padEnd(16)} strikes of one beat are ${(sp.mean * 1000).toFixed(0)} ms apart on average, ${(sp.max * 1000).toFixed(0)} at most; strikes a drummer: ${n.join(' ')}; mean power ${(pw.reduce((a, s) => a + s.power, 0) / pw.length).toFixed(2)}`);
  }
}
