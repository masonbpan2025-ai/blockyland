// The archery skill test without a browser: the film's own moves and cameras (src/cinema/skillTests/archeryMoves.js)
// played by plain box figures, every frame at 30 fps.
//   node film/scripts/acting-strip.mjs film/guides/tests/ARCHERY/study.mjs [name,name...] --out=<dir>
// `node film/guides/tests/ARCHERY/study.mjs` by itself runs what needs no picture: cineArchery.auditArchery on every
// declared shot (--fault=<name> breaks the archers on purpose: the audit must find it), and prints every shot's times.
import * as T from 'three';
import { pathToFileURL } from 'node:url';
import { poseFigure } from '../../../../src/cinema/ironFigure.js';
import * as AR from '../../../../src/cinema/cineArchery.js';
import { createMoves } from '../../../../src/cinema/skillTests/archeryMoves.js';
import { ARCHERY_STORY as story, T as AT, CUT } from '../../../../src/cinema/skillTests/archeryStory.js';
import { boxFigure, itemWeapon, shieldBoard, armour } from '../../../scripts/acting-strip-lib.mjs';

export const GY = 3, F = 1 / 30;
const flag = k => process.argv.find(a => a.startsWith(`--${k}=`))?.split('=')[1] ?? null;
const world = new T.Group(); world.name = 'world';
const wei = boxFigure({ name: 'wei', tall: 1.03 }); armour(wei, { helmet: false });
const archers = Array.from({ length: 12 }, (_, i) => { const f = boxFigure({ name: `archer${i}`, tall: [1, .97, 1.03, .99][i % 4] }); armour(f, { pauldrons: i % 2 ? [-1] : [] }); return f; });
const soldier = name => { const f = boxFigure({ name, torso: '#9a6a3a' }); itemWeapon(f, 'R', 'iron_sword', { length: 1.0, depth: .06 }); shieldBoard(f); armour(f); return f; };
const sentry = soldier('sentry'), shields = [0, 1, 2, 3].map(i => soldier(`shield${i}`));
const gor = boxFigure({ name: 'gor', tall: 1.32, wide: .68, torso: '#5a5e66' }); itemWeapon(gor, 'R', 'iron_axe', { length: 1.25, depth: .09, edge: process.argv.includes('--unfaced') ? null : 'lead' }); // (the right way round, as the film builds it: createMinecraftSword's { hand: 'R' }; --unfaced: as it was before 2026-11-27, its edge turned back at him) armour(gor, { k: 1.3, gauntlets: true });
export const cast = [wei, ...archers, sentry, ...shields, gor];
const pose = (fig, w, t, q = {}) => { fig.visible = true; poseFigure(fig, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase, run: w.run, y: q.y ?? GY, ...q, stride: (q.stride ?? 1) * (w.stride ?? 0) }); };
export const moves = createMoves({ wei, archers, sentry, shields, gor }, { GY, pose, root: world, fault: flag('fault') });
const shotOf = t => { const i = moves.shots.findLastIndex(s => t >= s.at - 1e-6); return [moves.shots[Math.max(0, i)], moves.shots[i + 1]?.at ?? story.duration]; };
/** Pose the film at t. Returns what to draw. */
export function renderAt(t) {
  const [shot] = shotOf(t);
  for (const a of cast) a.visible = false; moves.hideArrows();
  moves.direct[shot.scene](t);
  for (const a of cast) if (a.visible) a.updateMatrixWorld(true); world.updateMatrixWorld(true);
  return [...cast.filter(a => a.visible), world];
}
const filmCam = t => { const [shot, end] = shotOf(t); renderAt(t); return shot.cam(t, (t - shot.at) / (end - shot.at)); };
const through = (name, from, to, o = {}) => ({ name, from, to, pose: renderAt, camera: filmCam, ground: GY, w: 480, h: 270, cols: 6, ...o });
const TM = moves.times, M = moves.marks;
const at = (p, { az = 0, d = 5, h = 1.3, up = 1.3, fov = 36 } = {}) => () => ({ pos: [p[0] + Math.sin(az) * d, GY + h, p[1] + Math.cos(az) * d], look: [p[0], GY + up, p[1]], fov });
export const studies = [
  // every act through the film's own cameras, every 3rd frame
  through('act1_all', AT.take, AT.draw - F, { step: 3 * F }), through('act2_all', AT.draw, AT.rank - F, { step: 3 * F }), through('act3_all', AT.rank, AT.walk - F, { step: 3 * F }),
  through('act4_all', AT.walk, AT.comes - F, { step: 3 * F }), through('act5_all', AT.comes, AT.end - F, { step: 3 * F }),
  // every frame of the shot of Act I, through the film's lens and from three sides
  through('one_take', AT.take + 38 * F, AT.loose1 - F), through('one_loose', AT.loose1, AT.hit1 - F), through('one_hit', AT.hit1, AT.again - F), through('one_again', AT.again, AT.draw - F, { step: 2 * F }),
  { ...through('one_front', AT.loose1, AT.hit1 + 4 * F, { w: 360, h: 360, cols: 8 }), camera: at([M.W.x + .3, M.W.z], { az: Math.PI / 2, d: 5 }) },
  { ...through('one_top', AT.loose1, AT.hit1 + 4 * F, { step: 2 * F, w: 360, h: 360, cols: 8 }), camera: () => ({ pos: [M.W.x + .4, GY + 6.5, M.W.z + .01], look: [M.W.x + .4, GY + 1, M.W.z], fov: 36 }) },
  { ...through('one_back', AT.loose1, AT.hit1 + 4 * F, { w: 360, h: 360, cols: 8 }), camera: at([M.W.x + .3, M.W.z], { az: Math.PI, d: 4.6 }) },
  through('two_draw', AT.draw, AT.slow - F), through('two_slow', AT.slow, AT.hit2 - F, { step: 2 * F }), through('two_hit', AT.hit2, AT.rank - F),
  through('rank', AT.rank, AT.order - F, { step: 2 * F }), through('order', AT.order, AT.sky - F), through('sky', AT.sky, AT.rain - F), through('rain', AT.rain, AT.peek - F), through('peek', AT.peek, AT.walk - F, { step: 2 * F }),
  { ...through('rank_side', AT.rank + 20 * F, AT.sky, { step: 2 * F, w: 640, h: 270, cols: 4 }), camera: () => ({ pos: [M.RX + 9, GY + 1.6, .5], look: [M.RX, GY + 1.2, .5], fov: 50 }) },
  through('walk', AT.walk, AT.duck - F), through('duck', AT.duck, AT.comes - F),
  { ...through('walk_top', AT.walk, AT.duck - F, { step: 3 * F, w: 360, h: 360, cols: 6 }), camera: t => { const x = M.WALK[1].route(t).x; return { pos: [x, GY + 7, -10 + .01], look: [x, GY + 1, -10], fov: 40 }; } },
  through('comes', AT.comes, AT.line - F, { step: 2 * F }), through('line', AT.line, AT.through - F, { step: 2 * F }), through('through', AT.through, AT.knee - F, { step: 2 * F }), through('knee', AT.knee, AT.last - F), through('last', AT.last, AT.falls - F), through('falls', AT.falls, AT.after - F), through('after', AT.after, AT.end - F, { step: 3 * F }),
];

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log(`film ${story.duration.toFixed(2)} s, ${CUT.length} shots`);
  for (const s of CUT) console.log(`  ${s.at.toFixed(3).padStart(7)}  ${s.id.padEnd(8)} ${s.name}`);
  console.log('releases and arrivals (film s):'); for (const [k, [r, h]] of Object.entries(TM.release)) console.log(`  ${k.padEnd(44)} release ${r.toFixed(3)}  arrives ${h.toFixed(3)}`);
  console.log(`Act II: draw ${TM.TM2.drawAt.toFixed(3)} anchor ${TM.TM2.anchor.toFixed(3)} release ${TM.TM2.release.toFixed(3)} cut ${TM.TM2.cut.toFixed(3)} slow to ${TM.TM2.slowEnd.toFixed(3)} wide ${TM.TM2.wideAt.toFixed(3)} hit ${TM.TM2.hit.toFixed(3)}`);
  const found = await AR.auditArchery({ render: t => renderAt(t), shots: moves.audit, ranks: moves.ranks });
  for (const f of found) console.log(`  [${f.kind}] ${f.who} at ${f.t.toFixed(2)} s: ${f.text}`);
  console.log(found.length ? `${found.length} finding(s) on ${moves.audit.length} declared shots` : `clean: ${moves.audit.length} declared shots`);
  process.exitCode = found.length ? 1 : 0;
}
