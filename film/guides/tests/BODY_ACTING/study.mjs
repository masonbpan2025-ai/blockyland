// The body-acting skill test without a browser: the film's own moves and cameras (src/cinema/skillTests/
// bodyActingMoves.js) played by plain box figures holding the game's real item sprites, every frame at 30 fps.
//   node film/scripts/acting-strip.mjs film/guides/tests/BODY_ACTING/study.mjs [name,name...] --out=<dir>
// Studies: one per shot of the film through its own camera (line, line2, command, command2, run, run2, fallBefore,
// fall, blowBefore, blow), and the fast actions again from the side, close (command_side, slam_side, fall_side,
// blow_side). `node film/guides/tests/BODY_ACTING/study.mjs` by itself runs the checks that need no picture: held
// things through their holder (cineBodies.js heldClashes and the corners check-film-grips.mjs tests), weapons under
// the ground, at every frame of the film.
import * as T from 'three';
import { pathToFileURL } from 'node:url';
import { poseFigure, wristFists } from '../../../../src/cinema/ironFigure.js';
import { heldClashes } from '../../../../src/cinema/cineBodies.js';
import * as A from '../../../../src/cinema/cineActing.js';
import { createMoves } from '../../../../src/cinema/skillTests/bodyActingMoves.js';
import { BODY_ACTING_STORY as story, T as AT } from '../../../../src/cinema/skillTests/bodyActingStory.js';
import { boxFigure, itemWeapon, shieldBoard, cloak, armour } from '../../../scripts/acting-strip-lib.mjs';

const GY = 3, F = 1 / 30;
const onRock = (x, z) => x >= 31 && x < 33 && z >= 1 && z < 3, onBank = (x, z) => x >= 21 && x < 39 && z >= -18 && z < -4; // (the film's set: bodyActingFilm.js)
export const groundAt = (x, z) => (onRock(x, z) || onBank(x, z) ? GY + 1 : GY);

// the cast, with the film's sizes and weapons (bodyActingFilm.js)
const rook = boxFigure({ name: 'rook', tall: 1.06 }); itemWeapon(rook, 'R', 'iron_sword', { length: 1.05, depth: .06 }); cloak(rook); armour(rook);
const brakk = boxFigure({ name: 'brakk', tall: 1.2, wide: .68 }); itemWeapon(brakk, 'R', 'mace', { length: 1.1, depth: .11 }); armour(brakk, { helmet: false, k: 1.3, gauntlets: true });
const kes = boxFigure({ name: 'kes', tall: .96, skirt: 0 }); itemWeapon(kes, 'R', 'netherite_sword', { length: 1.38, depth: .06 }); armour(kes, { helmet: false, pauldrons: [1], k: .9 });
const oda = boxFigure({ name: 'oda' }); itemWeapon(oda, 'R', 'iron_sword', { length: 1.0, depth: .06 }); shieldBoard(oda); armour(oda);
const fenn = boxFigure({ name: 'fenn' }); armour(fenn, { helmet: false, pauldrons: [] });
A.gripAtMiddle(itemWeapon(fenn, 'L', 'bow', { length: 1.15, depth: .05, as: 'bow' }));
const guards = [0, 1, 2, 3].map(i => {
  const g = boxFigure({ name: `guard${i + 1}`, tall: [.97, 1.03, .99, 1][i] });
  itemWeapon(g, 'R', ['stone_sword', 'iron_sword', 'iron_axe', 'stone_sword'][i], { length: 1.0, depth: .06, edge: process.argv.includes('--unfaced') ? null : 'lead' }); // (the axe the right way round, as the film builds it with { hand: 'R' }; --unfaced: as it was before 2026-11-27) armour(g, { pauldrons: (i + 1) % 2 === 0 ? [-1, 1] : [-1] });
  return g;
});
export const cast = [rook, brakk, kes, oda, fenn, ...guards];
// round 06, as bodyActingFilm.js: every fist turns with its wrist; the captain's and the soldiers' swords are held under the guard
for (const a of cast) wristFists(a);
for (const a of [rook, guards[0], guards[1]]) A.gripAtGuard(a.props.weapon);
const pose = (fig, w, t, q = {}) => { fig.visible = true; poseFigure(fig, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase, run: w.run, y: q.y ?? groundAt(w.x, w.z), ...q, stride: (q.stride ?? 1) * (w.stride ?? 0) }); };
export const moves = createMoves({ rook, brakk, kes, oda, fenn, guards }, { GY, pose });
const { times: TM, marks: M } = moves;

const rock = new T.Mesh(new T.BoxGeometry(2, 1, 2), new T.MeshBasicMaterial({ color: '#8c8c90' })); rock.position.set(32, GY + .5, 2); rock.updateMatrixWorld(true);
// Act VII's canes (round 08): plain boxes of the film's sizes, in the picture only while that act plays; `set` is where a dropped sword lies
for (const p of moves.props) { const m = new T.Mesh(new T.BoxGeometry(...p.size), new T.MeshBasicMaterial({ color: p.kind === 'stump' ? '#6a4a2a' : '#9ac04a' })); p.group.add(m); p.group.visible = false; }
const SET7 = [...moves.props.map(p => p.group), moves.set];
const WHO = { line: M.LINE, command: [rook, ...guards, rock], run: [brakk, ...guards], fall: [rook], blow: [kes, oda], arms: [guards[1], guards[0]], basics: [...moves.basics.cast, ...SET7] };
/** Pose the film at t: every figure of the scene that plays then. Returns what to draw. */
export function renderAt(t) {
  const i = moves.shots.findLastIndex(s => t >= s.at), shot = moves.shots[Math.max(0, i)];
  for (const a of cast) a.visible = false;
  for (const p of moves.props) p.group.visible = shot.scene === 'basics'; if (shot.scene !== 'basics') moves.basics.away();
  moves.direct[shot.scene](t);
  if (shot.scene === 'run' && t < moves.shots.find(s => s.name.startsWith('III: sprint')).at) guards[3].visible = false;
  for (const a of cast) a.updateMatrixWorld(true);
  for (const o of SET7) o.updateMatrixWorld(true);
  return { shot, end: moves.shots[i + 1]?.at ?? story.duration, figures: WHO[shot.scene] };
}
const filmCam = t => { const { shot, end } = renderAt(t); return shot.cam(t, (t - shot.at) / (end - shot.at)); };
const through = (name, from, to, o = {}) => ({ name, from, to, pose: t => renderAt(t).figures.filter(f => f.visible !== false), camera: filmCam, ground: GY, w: 384, h: 216, cols: 8, ...o });
/** A camera of the study's own: side-on to a point that may move. */
const side = (at, { az = Math.PI / 2, d = 6, h = 1.1, fov = 34, up = 1.1 } = {}) => t => { const p = typeof at === 'function' ? at(t) : at; return { pos: [p[0] + Math.sin(az) * d, GY + h, p[1] + Math.cos(az) * d], look: [p[0], (p[2] ?? GY) + up, p[1]], fov }; };
const S = Object.fromEntries(moves.shots.map((s, i) => [s.scene + (s.name.startsWith('Before') ? 'Before' : moves.shots.slice(0, i).some(x => x.scene === s.scene && !x.name.startsWith('Before')) ? '2' : ''), [s.at, moves.shots[i + 1]?.at ?? story.duration]]));
const heavyAt = t => { const tb = moves.parts.slamStop(t); if (tb < TM.T_TK) { const w = moves.parts.heavyRoute(t); return [w.x, w.z]; } const p = moves.parts.heavyLeap.place(tb); return [p.x, p.z, p.y]; };

export const studies = [
  // every shot through the film's own camera (the long ones every 3rd frame; the actions below at every frame)
  through('lineBefore', S.lineBefore[0], S.lineBefore[1] - F, { step: 6 * F }),
  through('line', S.line[0], S.line[1] - F, { step: 12 * F, cols: 4, w: 480, h: 270 }),
  through('line2', S.line2[0], S.line2[1] - F, { step: 12 * F, cols: 4, w: 480, h: 270 }),
  through('command', TM.T_RAISE - 12 * F, TM.T_RAISE + 27 * F),
  // round 06: the swing, every frame the film draws (30 a second) and every frame the Theater draws at 20; and close, from the front
  through('swing', TM.T_RAISE - 8 * F, TM.T_POINT + 7 * F, { w: 480, h: 270, cols: 8 }),
  through('swing_big', TM.T_RAISE - 9 * F, TM.T_POINT + 4 * F, { step: 3 * F, w: 960, h: 540, cols: 4 }),
  through('swing20', TM.T_RAISE - .3, TM.T_POINT + .25, { step: 1 / 20, w: 640, h: 360, cols: 6 }),
  { ...through('swing_front', TM.T_RAISE - 8 * F, TM.T_HANDS + 7 * F, { w: 360, h: 400, cols: 8 }), camera: () => { const m = M.ROOK_C, d = [-Math.sin(m.yaw), -Math.cos(m.yaw)]; return { pos: [m.x + d[0] * 5.2, GY + 2.3, m.z + d[1] * 5.2], look: [m.x, GY + 2.5, m.z], fov: 40 }; } },
  through('command_all', S.command[0], S.command[1] - F, { step: 3 * F }),
  through('command2', S.command2[0], S.command2[1] - F, { step: 2 * F }),
  through('run', S.run[0], S.run[1] - F, { step: 2 * F }),
  through('run2', TM.T_TK - 10 * F, TM.T_SLAM + 21 * F),
  through('run2_all', S.run2[0], S.run2[1] - F, { step: 3 * F }),
  through('fallBefore', S.fallBefore[0], S.fallBefore[1] - F, { step: 3 * F }),
  through('fall', S.fall[0], S.fall[0] + 47 * F),
  through('fall_end', TM.T_WHIP, S.fall[1] - F),
  through('fall_all', S.fall[0], S.fall[1] - F, { step: 3 * F }),
  through('blowBefore', S.blowBefore[0], S.blowBefore[1] - F, { step: 3 * F }),
  through('blow', TM.T_BLOW - 18 * F, TM.T_BLOW + 29 * F),
  through('blow_all', S.blow[0], S.blow[1] - F, { step: 3 * F }),
  // the key poses large, as the lens has them
  through('blow_top', TM.T_BLOW - 9 * F, TM.T_BLOW - 2 * F, { w: 640, h: 360, cols: 4 }),
  through('order_hold', TM.T_RAISE - 2 * F, TM.T_RAISE + 12 * F, { step: 2 * F, w: 640, h: 360, cols: 4 }),
  through('leap_air', TM.T_TK + 2 * F, TM.T_TK + 17 * F, { step: 2 * F, w: 640, h: 360, cols: 4 }),
  through('fall_x', TM.T_LAND - 8 * F, TM.T_LAND + 7 * F, { step: 2 * F, w: 640, h: 360, cols: 4 }),
  // the same actions from the side, close, with nothing in the way
  { ...through('line_front', S.line[0], S.line2[1] - F, { step: 9 * F }), camera: () => ({ pos: [0, GY + 1.1, 9.5], look: [0, GY + 1.05, 0], fov: 38 }), w: 480, h: 216, cols: 6 },
  { ...through('command_side', TM.T_RAISE - 12 * F, TM.T_RAISE + 27 * F), camera: side([32, 2], { az: 2.2, d: 5.5, up: 2.3, h: 2.2 }) },
  { ...through('slam_side', TM.T_TK - 10 * F, TM.T_SLAM + 21 * F), camera: side(t => { const p = heavyAt(t); return [Math.max(p[0], M.X_TK - 1) + 1, M.RZ]; }, { az: 0, d: 8, up: 1.7, h: 1.2 }) },
  { ...through('run_side', S.run[0], S.run[0] + 31 * F), camera: side(t => heavyAt(t), { az: 0, d: 7, up: 1.4 }) },
  { ...through('fall_side', S.fall[0], S.fall[0] + 47 * F), camera: side([M.FALL_TO[0] + .6, M.FALL_TO[1]], { az: 0, d: 6.5, up: 1.6, h: 1.2, fov: 40 }) },
  { ...through('blow_side', TM.T_BLOW - 18 * F, TM.T_BLOW + 29 * F), camera: side([30.6, -40], { az: 0, d: 6, up: 1.3 }) },
  // round 04: arms. The user's two examples from the side, and the arms act through its own lens
  { ...through('order_side', TM.T_RAISE - 8 * F, TM.T_RAISE + 23 * F, { w: 480, h: 360, cols: 8 }), camera: side([32, 2], { az: 2.2, d: 5.2, up: 2.6, h: 2.4, fov: 40 }) },
  { ...through('thrust_side', TM.T_THRUST - 12 * F, TM.T_THRUST + 11 * F, { w: 480, h: 270, cols: 6 }), camera: side([30.4, -40], { az: 0, d: 5.4, up: 1.2 }) },
  // round 05: the arms act is six shots; each through its own lens, every frame where the arm acts
  through('arms_before', AT.armsBefore, TM.T_ARMS - F, { step: 2 * F, w: 480, h: 270, cols: 6 }),
  through('arms_all', TM.T_ARMS, AT.end - F, { step: 4 * F, w: 480, h: 270, cols: 8 }),
  through('arms_sky', TM.T_SKY - 9 * F, TM.T_SKY + 20 * F, { w: 480, h: 270, cols: 6 }),
  through('arms_beck', TM.T_BECKON - 12 * F, TM.T_BECKON + 17 * F, { w: 480, h: 270, cols: 6 }),
  through('arms_thrust', TM.T_JAB - 12 * F, TM.T_JAB + 17 * F, { w: 480, h: 270, cols: 6 }),
  through('arms_lift', TM.T_LIFT - 12 * F, TM.T_LIFT + 17 * F, { w: 480, h: 270, cols: 6 }),
  through('arms_push', TM.T_PUSH - 11 * F, TM.T_PUSH + 36 * F, { step: 2 * F, w: 480, h: 270, cols: 6 }),
  // round 08: Act VII, each shot through its own lens (the act alone, with its numbers: outputs/skill-tests/body-acting/round-08/tools/basics-study.mjs)
  through('basics_all', AT.basics, AT.finish - F, { step: 4 * F, w: 384, h: 216, cols: 8 }),
  ...Object.entries(TM.BASICS.CUT).filter(([k]) => k !== 'end').map(([k, at], i, all) => through(`basics_${k}`, at, (all[i + 1]?.[1] ?? AT.finish) - F, { w: 480, h: 270, cols: 6, ...(k === 'knees' || k === 'point' ? { step: 2 * F } : {}) })),
];

// ------------------------------------------------------------------ the checks that need no picture
/** What check-film-grips.mjs tests: the points of a held prop against the boxes of its holder (a skinned limb: one box a bone). */
export function gripHits(a, grip = .16) {
  const props = new Set(Object.values(a.props).filter(o => o?.isObject3D)), under = o => { for (let x = o; x && x !== a; x = x.parent) if (props.has(x)) return true; return false; };
  const body = []; a.traverse(o => { if (o.isMesh && !under(o)) { o.geometry.boundingBox ?? o.geometry.computeBoundingBox(); body.push(o); } });
  const out = [], inv = new T.Matrix4(), p = new T.Vector3(), q = new T.Vector3();
  const volumesOf = m => {
    const bb = m.geometry.boundingBox; if (!m.isSkinnedMesh || m.skeleton?.bones.length !== 2) return [{ m: m.matrixWorld, bone: null, min: bb.min.toArray(), max: bb.max.toArray() }];
    const jy = m.skeleton.bones[1].position.y, lo = Math.min(0, jy), hi = Math.max(0, jy);
    return m.skeleton.bones.map((bone, i) => ({ bone, m: new T.Matrix4().multiplyMatrices(bone.matrixWorld, m.skeleton.boneInverses[i]).multiply(m.bindMatrix),
      min: [bb.min.x, i === 0 ? Math.max(bb.min.y, lo) : jy < 0 ? bb.min.y : hi, bb.min.z], max: [bb.max.x, i === 0 ? Math.min(bb.max.y, hi) : jy < 0 ? lo : bb.max.y, bb.max.z] }));
  };
  const vols = body.map(m => ({ m, v: volumesOf(m) }));
  for (const [hand, sideName] of [[a.handR, 'right'], [a.handL, 'left']]) {
    const hp = hand.getWorldPosition(new T.Vector3()), fore = sideName === 'right' ? a.foreR : a.foreL, upper = sideName === 'right' ? a.armR : a.armL, onFore = m => { for (let x = m; x; x = x.parent) if (x === upper) return true; return false; }; // (on the arm that holds it: forearm, upper arm, and what they wear)
    const other = hand === a.handR ? a.handL : a.handR, op = other.getWorldPosition(new T.Vector3());
    hand.traverse(o => {
      if (!o.isMesh || !under(o)) return; o.geometry.boundingBox ?? o.geometry.computeBoundingBox(); const bb = o.geometry.boundingBox, pos = o.geometry.attributes.position, pts = [];
      if (pos.count <= 24) { for (const x of [bb.min.x, bb.max.x]) for (const y of [bb.min.y, bb.max.y]) for (const z of [bb.min.z, bb.max.z]) pts.push([x, y, z]); pts.push([(bb.min.x + bb.max.x) / 2, (bb.min.y + bb.max.y) / 2, (bb.min.z + bb.max.z) / 2]); }
      else for (let i = 0, n = Math.max(1, Math.floor(pos.count / 200)); i < pos.count; i += n) pts.push([pos.getX(i), pos.getY(i), pos.getZ(i)]);
      // the check's rule (round 03): the handle below the fist is allowed its own length against the forearm that
      // holds it (forearm and upper arm) and what is worn on that arm, and the grip (0.16 m) against every other part; above the fist, the grip
      const ownR = Math.max(grip, Math.min(.3, Math.max(0, -bb.min.y) * a.scale.x + .04));
      for (const c of pts) {
        p.set(...c).applyMatrix4(o.matrixWorld); const near = p.distanceTo(hp); if (near < grip) continue;
        if (c[1] < .02 && p.distanceTo(op) < grip && op.distanceTo(hp) < .3) continue; // a second fist on the same hilt
        for (const { m, v } of vols) {
          let inHand = false; for (let x = m; x && x !== a; x = x.parent) if (x === hand) inHand = true; if (inHand) continue;
          const e = .015;
          for (const w of v) {
            if (c[1] < 0 && (w.bone ? w.bone === fore || w.bone === upper : onFore(m)) && near < ownR) continue;
            inv.copy(w.m).invert(); q.copy(p).applyMatrix4(inv);
            if (q.x > w.min[0] + e && q.x < w.max[0] - e && q.y > w.min[1] + e && q.y < w.max[1] - e && q.z > w.min[2] + e && q.z < w.max[2] - e) { out.push(`${o.parent.name} (${sideName} hand) ${(c[1] * 100).toFixed(0)} cm ${c[1] < 0 ? 'below' : 'above'} the fist in ${w.bone ? (w.bone === fore ? 'the forearm that holds it' : 'a limb or the torso') : onFore(m) ? 'a piece worn on the forearm that holds it' : 'a part on the ' + (['head', 'chest', 'torso', 'hips', 'armL', 'armR', 'foreL', 'foreR', 'legL', 'legR', 'shinL', 'shinR'].find(k => { for (let x = m; x; x = x.parent) if (x === a[k]) return true; return false; }) ?? 'body')}`); return; }
          }
        }
      }
    });
  }
  return out;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href && process.argv.includes('--report')) {
  // every declared action as a viewer counts it: frames of rise, held at the top, strike, held after (30 fps)
  for (const a of moves.actions) {
    const P = []; for (let i = -30; i <= 30; i++) { renderAt(a.at + i * F); a.who.updateMatrixWorld(true); P.push(a.tip.getWorldPosition(new T.Vector3())); }
    const p = A.strikeProfile(P, 30);
    console.log(`${a.at.toFixed(3).padStart(7)} ${a.who.name.padEnd(7)} ${a.name.padEnd(26)} rise ${String(p.rise).padStart(2)}  top held ${p.topHeld}  strike ${p.strike}  held after ${String(p.holdFrames).padStart(2)}  drawn back ${(p.back * 100).toFixed(0)}%  top ${(p.top * 30).toFixed(0)} m/s${p.strike > 5 ? '  SLOW' : ''}${p.wind < 5 || (p.back < .1 && (p.prep < .1 || p.same > .7)) ? `  NO WIND-UP (anticipation ${p.wind} f, travelled ${(p.prep * 100).toFixed(0)}% of the strike, ${p.same.toFixed(2)} the same way)` : ''}${p.held ? '' : '  NOT HELD'}`);
  }
  for (const Ld of moves.landings) {
    const rows = []; for (let i = -1; i <= 14; i++) { renderAt(Ld.at + i * F); const m = A.measure(Ld.who); rows.push(`${i}:${m.hip.toFixed(2)}`); }
    console.log(`${Ld.at.toFixed(3).padStart(7)} ${Ld.who.name.padEnd(7)} ${Ld.name.padEnd(26)} hips (share of standing) by frame from contact  ${rows.join(' ')}`);
  }
} else if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href && process.argv.includes('--audit')) {
  // the film's own acting check (cineActing.auditActing: what check-film-acting.mjs runs in the page), here on the
  // box figures through the film's cameras, in seconds; --before audits the stretches that show the faults on purpose
  const camera = new T.PerspectiveCamera(40, 16 / 9, .1, 400), before = process.argv.includes('--before');
  const render = t => { const c = filmCam(t); camera.position.copy(c.pos); camera.up.set(0, 1, 0); camera.lookAt(c.look); if (c.roll) camera.rotateZ(c.roll); camera.fov = c.fov ?? 40; camera.updateProjectionMatrix(); camera.updateMatrixWorld(true); };
  const AFTER = moves.before.map(([, b], i) => [b, moves.before[i + 1]?.[0] ?? story.duration]);
  const found = await A.auditActing({ render, camera, duration: story.duration, cast, groups: moves.groups, cuts: moves.cuts,
    ...(before ? { actions: moves.beforeActions, landings: moves.beforeLandings, skip: AFTER } : { actions: moves.actions, landings: moves.landings, skip: moves.before }) });
  for (const o of found.sort((x, y) => x.from - y.from)) console.log(`${o.from.toFixed(2).padStart(6)}-${o.to.toFixed(2).padEnd(6)} ${o.kind.padEnd(10)} ${String(o.who).padEnd(8)} ${o.why}`);
  const real = found.filter(o => !o.note); console.log(real.length ? `${real.length} finding(s)` : 'clean' + (found.length ? ` (and ${found.length} note(s) of what the film asked not to be checked)` : ''));
  if (!before) for (const [name, t, who] of [['the run, first frame', S.run[0] + F, brakk], ['the run, last frame', S.run[1] - 2 * F, brakk], ['the order held', TM.T_RAISE + 5 * F, rook], ['the sword levelled', TM.T_POINT + 4 * F, rook], ['the leap, arms wide', TM.T_TK + 6 * F, brakk], ['the leap, arms up', TM.T_TK + 11 * F, brakk], ['the slam', TM.T_HIT + 3 * F, brakk], ['the fall, X', TM.T_LAND - 4 * F, rook], ['the landing', TM.T_LAND + 3 * F, rook], ['the hero pose', TM.T_WHIP + 8 * F, rook], ['the blow at the top', TM.T_BLOW - 5 * F, kes], ['the blow held', TM.T_BLOW + 5 * F, kes]]) {
    render(t); const sn = A.seen(who, camera), m = A.measure(who);
    console.log(`  ${name.padEnd(22)} ${t.toFixed(2)}  size ${(sn.size * 100).toFixed(0)}% of the frame  in frame ${typeof sn.inFrame === "number" ? sn.inFrame.toFixed(2) : sn.inFrame}  head ${sn.headIn ? 'in' : 'OUT'}  arms seen ${sn.arms.toFixed(2)}  weapon seen ${(sn.weapon ?? 0).toFixed(2)}  lean ${m.lean.toFixed(0)}  hip ${m.hip.toFixed(2)}`);
  }
} else if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const found = new Map(), note = (k, t) => { const o = found.get(k); if (o) { o.to = t; o.n++; } else found.set(k, { from: t, to: t, n: 1 }); };
  const P = new T.Vector3();
  for (let i = 0; i <= Math.round(story.duration * 30); i++) {
    const t = i * F, { figures, shot } = renderAt(t);
    for (const a of figures) {
      if (!a.spec || a.visible === false) continue;
      for (const c of heldClashes(a)) note(`${a.name}: ${c.prop} through the ${c.part} [${shot.name}]`, t);
      if (process.argv.includes('--grips')) for (const g of gripHits(a)) note(`${a.name}: ${g} [${shot.name}] (grips)`, t);
      // a blade behind the board of the shield, on the bearer's side, has gone through it (the film's checkSolids)
      if (a !== oda && a.props.tip && figures.includes(oda)) for (const k of [.3, .5, .7, .85, .97]) { const p = oda.props.shield.worldToLocal(a.props.weapon.localToWorld(P.set(0, a.props.tip.position.y * k, 0))); if (Math.abs(p.x) < .31 && Math.abs(p.z) < .47 && p.y > -.075 && p.y < .5) { note(`${a.name}: blade through the shield [${shot.name}]`, t); break; } }
      if (a.props.tip) for (const k of [.45, .75, .97]) { a.props.weapon.localToWorld(P.set(0, a.props.tip.position.y * k, 0)); if (P.y < groundAt(P.x, P.z) - .02) note(`${a.name}: weapon ${Math.round(k * 100)}% along under the ground [${shot.name}]`, t); }
      if (!a.userData.airborne && !(a.userData.gait?.stride > .05) && !a.userData.gait?.fly) { // (the boots are levelled under the shins: cineActing levelBoots)
        const g = groundAt(a.position.x, a.position.z), low = A.lowestOf(a) - g;
        if (low < -.05) note(`${a.name}: a boot or a knee ${(-low * 100).toFixed(0)} cm under the ground [${shot.name}]`, t);
        if (low > .13) note(`${a.name}: both feet above the ground [${shot.name}]`, t);
      }
    }
  }
  for (const [k, o] of found) console.log(`${o.from.toFixed(2).padStart(6)}-${o.to.toFixed(2).padEnd(6)} ${String(o.n).padStart(4)} f  ${k}`);
  console.log(found.size ? `${found.size} thing(s) to look at` : 'clean: nothing held goes through its holder, no weapon under the ground, every standing sole on it');
}
