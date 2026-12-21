// The arm-gestures test (film/guides/BODY_ACTING.md, "Arm gestures"; round 09) without a browser: the film's own
// scenes, things and lenses (src/cinema/skillTests/armActingMoves.js) played by plain box figures, at 30 fps.
//   node film/scripts/acting-strip.mjs film/guides/tests/BODY_ACTING/study-arms.mjs [name,name...] --out=<dir>
// Studies: one for each shot of the film through its own lens, every second frame (wave, wave2, point, point2, shade,
// bread, bread2, cup, cup2, cup3, toss, throw, throw2, punch, punch2, fear, comfort, comfort2, pray, pray2, cheer); the
// fast stretches again at every frame (name_all); and every gesture from a second lens beside or in front of the body
// (name_side), so a hand that looks right from one side and is wrong from the other is seen.
// `node film/guides/tests/BODY_ACTING/study-arms.mjs` by itself runs the checks that need no picture, at every frame
// of the film: an arm inside a trunk or a head (cineGesture.js armThrough), an arm whose root is off the trunk
// (shoulderGap: the user, 2026-12-08, "some arms are too detached from the body"), a contact out of the arm's reach, a
// hand that jumps between two frames inside a shot.
import * as T from 'three';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { poseFigure, wristFists, shoulderCaps } from '../../../../src/cinema/ironFigure.js';
import { buildExtrudedSwordGeometry } from '../../../../src/cinema/minecraftWeapons.js';
import * as G from '../../../../src/cinema/cineGesture.js';
import { createArmMoves, standItem } from '../../../../src/cinema/skillTests/armActingMoves.js';
import { ARM_ACTING_STORY as story, T as AT } from '../../../../src/cinema/skillTests/armActingStory.js';
import { boxFigure } from '../../../scripts/acting-strip-lib.mjs';

const GY = 3, F = 1 / 30;
const bram = boxFigure({ name: 'bram', tall: 1.08, wide: .56, torso: '#6a7a5a' }), tam = boxFigure({ name: 'tam', tall: .94, torso: '#8a7a9a' }), ilsa = boxFigure({ name: 'ilsa', tall: 1, torso: '#9a8a6a' });
export const cast = [bram, tam, ilsa];
for (const a of cast) { wristFists(a); shoulderCaps(a); }
const pose = (fig, w, t, q = {}) => { fig.visible = true; poseFigure(fig, { x: w.x, z: w.z, yaw: w.yaw, y: q.y ?? GY, ...q, stride: 0 }); };
export const moves = createArmMoves({ bram, tam, ilsa }, { GY, pose });

// the things and the set, in flat colours
const COL = { clay: '#b8683a', drink: '#3a2414', post: '#7a5a34', hay: '#d8b838', target: '#e8e0d0', snow: '#ffffff', table: '#8a6a40', stone: '#8a8a90', planks: '#a8824a', fire: '#ff9a2a' };
const box = (size, at, color) => { const m = new T.Mesh(new T.BoxGeometry(...size), new T.MeshBasicMaterial({ color })); m.position.set(...at); return m; };
const item = (name, size) => {
  const r = spawnSync('ffmpeg', ['-loglevel', 'error', '-i', `public/assets/items/${name}.png`, '-f', 'rawvideo', '-pix_fmt', 'rgba', '-'], { encoding: 'buffer' });
  if (r.status !== 0 || r.stdout.length !== 16 * 16 * 4) throw new Error(`cannot read public/assets/items/${name}.png`);
  return new T.Mesh(standItem(buildExtrudedSwordGeometry({ width: 16, height: 16, data: r.stdout }, { length: 1, depth: .05 }), size), new T.MeshBasicMaterial({ vertexColors: true }));
};
for (const p of moves.props) { if (p.kind === 'item') p.group.add(item(p.item, p.size)); else for (const [size, at, m] of p.parts) p.group.add(box(size, at, COL[m])); }
const SET = moves.set.blocks.map(([x, y, z, kind]) => box([1, 1, 1], [x + .5, y + .5, z + .5], COL[kind]));
for (const o of SET) o.updateMatrixWorld(true);
const THINGS = moves.props.map(p => p.group);

/** Pose the film at t. Returns the shot and what to draw. */
export function renderAt(t) {
  const i = Math.max(0, moves.shots.findLastIndex(s => t >= s.at)), shot = moves.shots[i];
  moves.direct[shot.scene](t);
  for (const o of [...cast, ...THINGS]) o.updateMatrixWorld(true);
  return { shot, end: moves.shots[i + 1]?.at ?? story.duration, figures: [...cast, ...THINGS].filter(o => o.visible !== false).concat(SET) };
}
const filmCam = t => { const { shot, end } = renderAt(t); return shot.cam(t, (t - shot.at) / (end - shot.at)); };
const through = (name, from, to, o = {}) => ({ name, from, to, pose: t => renderAt(t).figures, camera: filmCam, ground: GY, w: 384, h: 216, cols: 8, ...o });
/** A lens of the study's own: `d` m from a point, `az` degrees round it from the north (0: looking south at it), `h` m above the ground. */
const beside = (at, { az = 0, d = 4, h = 1.3, fov = 34, up = 1.3 } = {}) => t => {
  const p = typeof at === 'function' ? at(t) : at, a = az * Math.PI / 180;
  return { pos: [p[0] + Math.sin(a) * d, GY + h, p[1] - Math.cos(a) * d], look: [p[0], GY + up, p[1]], fov, roll: 0 };
};
const NAMES = ['wave', 'wave2', 'point', 'point2', 'shade', 'bread', 'bread2', 'cup', 'cup2', 'cup3', 'toss', 'throw', 'throw2', 'punch', 'punch2', 'fear', 'comfort', 'comfort2', 'pray', 'pray2', 'cheer'];
const span = i => [moves.shots[i].at, (moves.shots[i + 1]?.at ?? story.duration) - F];
const M = moves.marks, TM = moves.times;
const at = m => [m.x, m.z];
// every shot at three of its moments, one row a shot (the label is the cell's number: shot = floor(n / 3))
const CAM_T = moves.shots.flatMap((s, i) => { const [a, b] = span(i); return [a + .35 * (b - a), a + .55 * (b - a), a + .8 * (b - a)]; });
export const studies = [
  { name: 'cams', from: 0, to: CAM_T.length - 1, step: 1, pose: n => renderAt(CAM_T[Math.round(n)]).figures, camera: n => filmCam(CAM_T[Math.round(n)]), ground: GY, w: 480, h: 270, cols: 6 },
  ...NAMES.map((n, i) => through(n, ...span(i), { step: 2 * F })),
  // every frame of the stretches that are fast
  through('wave_all', TM.m1.ilsa.up - 12 * F, TM.m1.ilsa.end + 2 * F), through('point_all', AT.point + .3, TM.m2.bram.back + .5), through('reach_all', AT.bread + .2, TM.m4.pick.carried + 3 * F),
  through('give_all', TM.m4.give.out - 12 * F, TM.m4.take.carried + 2 * F), through('drink_all', TM.m5.grab - 16 * F, TM.m5.lowered + 3 * F), through('toss_all', TM.m6.release - 16 * F, TM.m6.caught + 10 * F),
  through('throw_all', AT.throw + .35, TM.m7.through + 6 * F), through('punch_all', TM.m8.guard - 4 * F, TM.m8.back + 9 * F), through('fear_all', TM.THUNDER - 2 * F, TM.m9.covered + 12 * F),
  through('comfort_all', AT.comfort + .4, TM.m10.on + 8 * F), through('pat_all', TM.m10.pat1 - 9 * F, TM.m10.pat2 + 6 * F), through('pray_all', AT.pray + .35, TM.m11.ilsa.bowed + 4 * F), through('cheer_all', AT.cheer + .25, TM.m12.bram.up + 14 * F),
  // from a second side
  through('wave_side', AT.wave + .4, TM.m1.ilsa.end + 4 * F, { camera: beside(at(M.M1.ilsa), { az: 150, d: 4.2 }), step: 2 * F }),
  through('wave_front', AT.wave + .4, TM.m1.ilsa.end + 4 * F, { camera: beside(at(M.M1.ilsa), { az: 30, d: 4.2 }) }),
  through('wave3_front', TM.m1.bram.up - 14 * F, TM.m1.bram.end + 4 * F, { camera: beside(at(M.M1.bram), { az: 90, d: 4.6, up: 1.6 }), step: 2 * F }),
  through('point_front', AT.point + .3, TM.m2.bram.end + 4 * F, { camera: beside(at(M.M2.bram), { az: 105, d: 4.4 }), step: 2 * F }),
  through('shade_front', AT.shade + .25, TM.m2.tam.end + 4 * F, { camera: beside(at(M.M2.tam3), { az: -60, d: 3.2, h: 1.5, up: 1.5 }), step: 2 * F }),
  through('shade_side', AT.shade + .25, TM.m2.tam.end + 4 * F, { camera: beside(at(M.M2.tam3), { az: 30, d: 3.2, h: 1.5, up: 1.5 }), step: 2 * F }),
  through('reach_side', AT.bread + .2, TM.m4.pick.carried + 3 * F, { camera: beside(at(M.M4.ilsa), { az: 90, d: 3.4 }) }),
  through('give_top', TM.m4.give.out - 12 * F, TM.m4.put.end + 2 * F, { camera: () => ({ pos: [31.5, GY + 6.5, 1.3], look: [31.5, GY + 1.2, 1.0], fov: 34, roll: 0 }), step: 2 * F }),
  through('drink_side', TM.m5.grab - 16 * F, TM.m5.end + 2 * F, { camera: beside(at(M.M5.bram), { az: 0, d: 3.4, h: 1.5, up: 1.4 }), step: 2 * F }),
  through('drink_front', TM.m5.grab - 16 * F, TM.m5.end + 2 * F, { camera: beside([29.7, .6], { az: 100, d: 3.0, h: 1.6, up: 1.5 }), step: 2 * F }),
  through('throw_side', AT.throw + .35, TM.m7.end + 2 * F, { camera: beside(at(M.M7.ilsa), { az: 180, d: 4.2, h: 1.4 }) }),
  through('throw_front', TM.m7b.wound - 14 * F, TM.m7b.end + 2 * F, { camera: beside(at(M.M7.ilsa), { az: 100, d: 4.0, h: 1.4 }) }),
  through('throw_top', AT.throw + .35, TM.m7.through + 6 * F, { camera: () => ({ pos: [30.6, GY + 7, 4.5], look: [30.6, GY + 1.2, 4.2], fov: 34, roll: 0 }) }),
  through('punch_top', TM.m8.guard - 4 * F, TM.m8.back + 9 * F, { camera: () => ({ pos: [M.M8.bram.x + .5, GY + 6.5, 4.5], look: [M.M8.bram.x + .5, GY + 1.2, 4.2], fov: 30, roll: 0 }) }),
  through('punch_front', TM.m8.guard - 8 * F, TM.m8.end + 2 * F, { camera: beside(at(M.M8.bram), { az: 60, d: 3.8, h: 1.5, up: 1.4 }), step: 2 * F }),
  through('fear_side', TM.THUNDER - 2 * F, TM.m9.end + 4 * F, { camera: beside(at(M.M9.tam), { az: 0, d: 3.2, h: 1.3, up: 1.2 }), step: 2 * F }),
  through('fear_front', TM.THUNDER - 2 * F, TM.m9.end + 4 * F, { camera: beside(at(M.M9.tam), { az: -90, d: 3.2, h: 1.3, up: 1.2 }), step: 2 * F }),
  through('comfort_back', AT.comfort + .3, TM.m10.end + 4 * F, { camera: beside([33.65, 1.0], { az: 110, d: 3.4, h: 1.7, up: 1.35 }), step: 2 * F }),
  through('pray_side', AT.pray + .3, TM.m11.ilsa.bowed + 16 * F, { camera: beside(at(M.M11.ilsa), { az: 80, d: 3.0, h: 1.4, up: 1.3 }) }),
  through('pray_front', AT.pray + .3, TM.m11.ilsa.end + 4 * F, { camera: beside(at(M.M11.ilsa), { az: 0, d: 3.0, h: 1.4, up: 1.3 }), step: 3 * F }),
  through('cheer_side', AT.cheer + .2, TM.m12.bram.end + 4 * F, { camera: beside(at(M.M11.bram), { az: 75, d: 3.6, h: 1.4, up: 1.6 }), step: 2 * F }),
];

// ------------------------------------------------------------------ the checks that need no picture
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const found = [], note = (what, t, n = 0) => { const f = found.findLast(o => o.what === what); if (f && t - f.to < 2.5 * F) { f.to = t; f.n = Math.max(f.n, n); } else found.push({ what, from: t, to: t, n }); };
  const prev = new Map(), p = new T.Vector3();
  let cutAt = -1;
  for (let i = 0; i <= Math.round(story.duration * 30) - 1; i++) {
    const t = i / 30, { shot } = renderAt(t), cut = shot.at !== cutAt; cutAt = shot.at;
    const shown = cast.filter(a => a.visible);
    for (const a of shown) {
      for (const h of G.armThrough(a, { others: shown.filter(b => b !== a) })) note(a.name + "'s " + h.side + ' arm is inside ' + (h.of === a.name ? 'its own' : h.of + "'s") + ' ' + h.part, t, h.depth);
      const gap = G.shoulderGap(a);
      for (const side of ['L', 'R']) {
        if (gap[side] > .01) note(a.name + "'s " + side + ' arm is off its shoulder', t, gap[side]);
        if (a.userData.caps[side].len > .24 * (a.spec.arm.size[0] / .23)) note(a.name + "'s " + side + ' shoulder is lifted so far that the arm reads long', t, a.userData.caps[side].len);
        const last = moves.perf[a.name].last[side]; if (last?.short > .015) note(a.name + "'s " + side + ' hand is short of its contact', t, last.short);
        a['hand' + side].getWorldPosition(p); const key = a.name + side, q = prev.get(key);
        if (q && !cut && p.distanceTo(q) > .6) note(a.name + "'s " + side + ' hand jumps in a frame', t, p.distanceTo(q));
        prev.set(key, p.clone());
      }
    }
    if (cut) for (const a of cast) if (!a.visible) { prev.delete(a.name + 'L'); prev.delete(a.name + 'R'); }
  }
  if (!found.length) console.log('clean: ' + Math.round(story.duration * 30) + ' frames, no arm inside a body or off its shoulder, no contact out of reach, no hand that jumps');
  for (const f of found) console.log(f.from.toFixed(2) + (f.to > f.from ? '-' + f.to.toFixed(2) : '') + ' s  ' + f.what + ' (at most ' + f.n.toFixed(3) + ' m)');
  process.exitCode = found.length ? 1 : 0;
}
