// The magic-vfx skill test filmed to CAMERA_SHOTS.md section 21 (round 06, the user, 2026-11-30: "limit the number of people that are in
// focus to no more than 5 ... use camera techniques like slow motion, zoom in, focus, etc"; "the only except is ... a big view of a large group
// of people ... doing the same thing, and in this case your camera view need to keep rotating"), on plain box figures, no browser.
// The expected numbers are the user's rule (five; the exception's wide turning on every frame, about the reference's 2.7 s,
// fight-reference 9:53.167-9:55.867) and a translation (an act staged elsewhere is the same act, moved), not read off the code under test.
// Who can be read is cameraShotsAttack.readable's measure (a head 40 px or more of a 1080-line frame, blurred under 12% of its width), held by
// tests/cameraShotsAttack.test.js.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { poseFigure, wristFists } from '../src/cinema/ironFigure.js';
import { createAttack } from '../src/cinema/skillTests/cameraShotsAttack.js';
import { T as CT } from '../src/cinema/skillTests/cameraShotsStory.js';
import { boxFigure, blade, shieldBoard } from '../film/scripts/acting-strip-lib.mjs';

const GY = 3, F = 1 / 30, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const box = (size, at) => { const m = new THREE.Mesh(new THREE.BoxGeometry(...size), new THREE.MeshBasicMaterial()); m.position.set(...at); return m; };
const pose = (fig, w, t, q = {}) => { fig.visible = true; poseFigure(fig, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase, run: w.run, y: q.y ?? GY, ...q, stride: (q.stride ?? 1) * (w.stride ?? 0) }); };
function attackCast() {
  const witch = boxFigure({ name: 'witch', tall: 1.06, skirt: .62 }); { const g = new THREE.Group(); g.add(box([.055, 2.05, .055], [0, 2.05 / 2 - .62, 0])); const cr = box([.1, .2, .05], [.12, 2.05 - .62 + .13, 0]); g.add(cr); g.userData.crystal = cr; witch.handR.add(g); witch.props.staff = g; }
  const thrower = boxFigure({ name: 'thrower', tall: 1.01, skirt: .5 }); { const m = box([.14, .14, .14], [0, -.02, 0]); thrower.handR.add(m); thrower.props.ember = m; }
  const archers = [0, 1, 2, 3, 4].map(i => { const f = boxFigure({ name: `archer${i}`, tall: [1, .97, 1.03, .99, 1][i], skirt: 0 }); const g = new THREE.Group(); g.add(box([.05, 1.5, .06], [0, 0, 0])); g.rotation.x = Math.PI / 2; f.handL.add(g); f.props.bow = g; return f; });
  const shields = [0, 1, 2, 3, 4].map(i => { const f = boxFigure({ name: `qi${i}`, tall: [1.01, .98, 1.02, 1, .99][i], skirt: 0 }); blade(f, 'R', 1.0); wristFists(f); shieldBoard(f); return f; });
  return { witch, thrower, archers, shields, everyone: [witch, thrower, ...archers, ...shields] };
}

test('the attack act staged on another field (createAttack places) is the same act, moved there: every body, every lens, every effect', () => {
  const off = [-24.6, -44.2], lift = 2;
  const a = attackCast(), b = attackCast();
  const XA = createAttack(a, { GY, pose, at: CT.attack });
  const P0 = XA.times.P, BL0 = XA.times.BL;
  // the camera-shots test's own places, moved by `off`, and the witch raised `lift` m onto something she stands on
  const XB = createAttack(b, { GY, pose, at: CT.attack, places: { bolt: [P0[0] + off[0], P0[1] + off[1]], fire: [BL0[0] + off[0], BL0[1] + off[1]], witch: [8 + off[0], 24 + off[1], GY + lift], thrower: [13.5 + off[0], 19 + off[1]] } });
  const TA = XA.times.AT;
  let frames = 0;
  for (let t = TA.staff + 1e-7; t < TA.end; t += 3 * F) {
    for (const [X, c] of [[XA, a], [XB, b]]) { for (const f of c.everyone) f.visible = false; X.direct(t); for (const f of c.everyone) f.updateMatrixWorld(true); }
    assert.ok(Math.abs(XA.clock(t) - XB.clock(t)) < 1e-9, `the scene's clock at ${t.toFixed(3)}`);
    const up = t < TA.strike ? lift : 0;   // (in the staff's shot the witch and her lens are raised; nobody else is shown)
    for (let i = 0; i < a.everyone.length; i++) { const fa = a.everyone[i], fb = b.everyone[i]; assert.equal(fa.visible, fb.visible, `${fa.name} shown at ${t.toFixed(3)}`); if (!fa.visible) continue;
      const pa = fa.head.getWorldPosition(V()), pb = fb.head.getWorldPosition(V()), want = pa.clone().add(V(off[0], fa === a.witch ? lift : 0, off[1]));
      assert.ok(pb.distanceTo(want) < 1e-6, `${fa.name}'s head at ${t.toFixed(3)}: ${pb.toArray().map(x => x.toFixed(3))} (want ${want.toArray().map(x => x.toFixed(3))})`); }
    const ca = XA.camAt(t), cb = XB.camAt(t), d = V(off[0], up, off[1]);
    assert.ok(cb.pos.distanceTo(ca.pos.clone().add(d)) < 1e-5 && cb.look.distanceTo(ca.look.clone().add(d)) < 1e-5, `the lens at ${t.toFixed(3)} is the act's lens moved`);
    assert.ok(Math.abs(ca.fov - cb.fov) < 1e-9 && Math.abs((ca.roll ?? 0) - (cb.roll ?? 0)) < 1e-9 && Math.abs(ca.lens.fstop - cb.lens.fstop) < 1e-6, `the lens's fov, roll and f-number at ${t.toFixed(3)}`);
    frames++;
  }
  assert.ok(frames > 90);
  // the effects and who they throw: the same blasts at the moved places
  const kinds = X => X.archers.map(m => m.go).concat(X.men.map(m => m.go));
  assert.deepEqual(kinds(XB), kinds(XA), 'the same men thrown, knocked down and ducking');
  for (const [p, q] of [[XA.effects.boltFx, XB.effects.boltFx], [XA.effects.fireFx, XB.effects.fireFx]]) { const pa = p.at ?? p.spec?.at, pb = q.at ?? q.spec?.at; if (pa && pb) assert.ok(Math.hypot(pb[0] - pa[0] - off[0], pb[2] - pa[2] - off[1]) < 1e-6, 'the blast is where the places put it'); }
});

// The magic-vfx test's every shot (its moves, its lenses, its clearings and culls, played on box figures as film/guides/tests/MAGIC_VFX/study.mjs plays them)
const study = await import('../film/guides/tests/MAGIC_VFX/study.mjs');
const { CUT, battle: BT } = await import('../src/cinema/skillTests/magicVfxStory.js');
const P = await import('../src/cinema/skillTests/magicVfxPlan.js');
const MV = study.moves, FAR = new Set(['open', 'thin', 'above', 'split', 'pour']), G0 = P.G0;
const hiddenAt = (id, b) => MV.hidden.some(h => h.id === id && b >= h.from && b < h.to);
/** Who a viewer can read on the film's frame at t (the full figures its shot poses, the battle's copies and the heroes' copies it draws). */
function inFocusAt(t) {
  const i = MV.shots.findLastIndex(s => t >= s.at - 1e-9), shot = MV.shots[i], end = MV.shots[i + 1]?.at ?? CUT.end;
  const cull = MV.cullOf(shot.id), siCull = MV.standInCull(shot.id);   // (first: a shot's cull is decided once, posing its scene, as the film decides them all before it plays)
  study.renderAt(t); if (FAR.has(shot.id)) for (const f of study.cast) f.visible = false;
  const fs_ = MV.focusSpec[shot.id], allow = fs_?.figsAt ? fs_.figsAt(t) : fs_?.figs; if (allow) for (const f of study.cast) if (f.visible && !allow.includes(f.name)) f.visible = false;   // (the film draws only a shot's named figures, by the frame when it names them so (figsAt); the rest as copies)
  const c = shot.cam(t, (t - shot.at) / (end - shot.at)), b = BT(t), copies = [];
  for (const m of study.battle.men) { if (cull.has(m.idx) || hiddenAt(m.id, b)) continue; const s = study.battle.state(m.idx, b), w = m.kind === 'horse' ? study.battle.horseOf(m.idx, b) : s; copies.push({ x: w.x, z: w.z, y: G0 + (m.kind === 'horse' ? 2.62 : (s.dead ?? 0) > .5 ? .25 : 1.62), name: m.id }); }
  for (const si of MV.standIns(b)) if (!si.fig.visible && si.state && !siCull.has(si.fig.name)) copies.push({ x: si.state.x, z: si.state.z, y: G0 + ((si.state.dead ?? 0) > .5 ? .25 : 1.62), name: si.fig.name });
  const ax_ = c.look.clone().sub(c.pos).normalize(), tan_ = Math.tan(c.fov * Math.PI / 360), drawn = copies.filter(q => { const d = new THREE.Vector3(q.x, q.y, q.z).sub(c.pos), z = d.dot(ax_); if (z < .3) return false; const right = new THREE.Vector3().crossVectors(ax_, new THREE.Vector3(0, 1, 0)).normalize(), up = new THREE.Vector3().crossVectors(right, ax_); return Math.abs(d.dot(right) / (z * tan_ * 16 / 9)) < 1 && Math.abs(d.dot(up) / (z * tan_)) < 1; }).length;
  return { shot, cam: c, drawn, who: MV.inFocus(c, study.cast.filter(f => f.visible), copies, shot.id) };
}

test('every shot of the magic-vfx test: at most five figures in focus on every frame (CAMERA_SHOTS.md 21); the attack act\'s white frames aside', () => {
  const flash = MV.attack.times.flash, over = [];
  for (let t = 1e-7; t < CUT.end; t += 2 * F) {
    if (flash.some(([a, b]) => t >= a - 1e-6 && t < b - 1e-6)) continue;
    if (MV.crowdSmear?.[MV.shots.findLast(q => t >= q.at - 1e-9).id]?.(t) > 0) continue;   // (round 08: a big view's smeared frame: crossing, not read; CAMERA_SHOTS 20b)
    const r = inFocusAt(t); if (r.who.length > 5) over.push(`${r.shot.id} ${t.toFixed(2)}: ${r.who.map(q => q.name).join(' ')}`);
  }
  assert.deepEqual(over, [], 'over five in focus');
});

test('the wides of many are the one exception: about 2.7 s, nobody readable, the lens turning on every frame, a few men in focus in the shot after', () => {
  const wides = MV.shots.filter(s => FAR.has(s.id));
  assert.ok(wides.length >= 4);
  for (const s of wides) {
    const i = MV.shots.indexOf(s), end = MV.shots[i + 1]?.at ?? CUT.end;
    assert.ok(end - s.at <= 2.75, `${s.id}: ${(end - s.at).toFixed(2)} s (the reference's wide: 2.7 s)`);
    let prev = null;
    for (let t = s.at + 1e-7; t < end - 1e-6; t += F) {
      const r = inFocusAt(t); if (!(MV.crowdSmear?.[s.id]?.(t) > 0)) assert.equal(r.who.length, 0, `${s.id} at ${t.toFixed(2)}: ${r.who.map(q => q.name).join(' ')} can be read`);
      const dir = r.cam.look.clone().sub(r.cam.pos).normalize();
      if (prev) { const turn = Math.acos(Math.min(1, dir.dot(prev.dir))) * 180 / Math.PI, moved = r.cam.pos.distanceTo(prev.pos); assert.ok(turn > .05 || moved > .02, `${s.id} at ${t.toFixed(2)}: the lens is still (${turn.toFixed(3)} degrees, ${moved.toFixed(3)} m)`); }
      prev = { dir, pos: r.cam.pos.clone() };
    }
    // (the cut in: the next shot, if there is one, is not another wide, and somebody in it can be read)
    const next = MV.shots[i + 1]; if (!next) continue;
    assert.ok(!FAR.has(next.id), `${s.id} is followed by another wide`);
    const tn = (next.at + (MV.shots[i + 2]?.at ?? CUT.end)) / 2; assert.ok(inFocusAt(tn).who.length >= 1, `${next.id}: nobody in focus after the wide ${s.id}`);
  }
});

test('the fire\'s standing column (cineMagicFx fire, opt-in stem): with 22 puffs each overlaps the next; the nine of before leave sky between them', async () => {
  const M = await import('../src/cinema/cineMagicFx.js');
  /** The column's puffs at frame f of a fire of size 1 standing at the origin: [height, size] near its axis, low to high. */
  const column = (stem, f = 30) => { const fx = M.createMagicFx(new THREE.Scene(), { ground: () => 0 }); fx.fire({ id: 'f', t: 10, at: [0, 0, 0], size: 1, ...(stem ? { stem } : {}) });
    const cam = { position: V(8, 2, 8) }; fx.update(10 + f * F, cam);
    const g = fx.layers.fire.geometry, n = g.instanceCount, p = g.attributes.iPos.array, s = g.attributes.iSize.array, out = [];
    for (let i = 0; i < n; i++) if (Math.hypot(p[i * 3], p[i * 3 + 2]) < .1) out.push([p[i * 3 + 1], s[i]]);
    return out.sort((a, b) => a[0] - b[0]); };
  for (const [stem, overlaps] of [[22, true], [undefined, false]]) {
    const c = column(stem); assert.ok(c.length >= (stem ?? 9) - 1, `the column's puffs: ${c.length}`);
    let worst = 0; for (let i = 1; i < c.length; i++) worst = Math.max(worst, (c[i][0] - c[i - 1][0]) / Math.min(c[i][1], c[i - 1][1]));
    // (a puff is drawn `size` across: the next one's middle within 0.6 of a puff's width of its own leaves no sky between them)
    if (overlaps) assert.ok(worst < .6, `stem ${stem}: puffs ${worst.toFixed(2)} of their width apart`); else assert.ok(worst > 1, `the nine of before: ${worst.toFixed(2)} of their width apart (the sky between them the critic saw)`);
  }
});

// (round 07, Gemini M3: round 06's test compared struckFaces with its own hit time, and the archer's shot's man, 2.33 s late on the film, passed.
//  Now the expected frame comes from the blows' own records: the film's arrival of the archer's shot (TM2: cineArcherShot's times from the cut
//  list) and every other blow as the lenses shake on it (moves.impacts, battle time, put on the film by the story's clock))
test('a man struck down shows pain from the frame he is struck, on the film, not seconds before or after (Gemini G1, M3; the user: "pain from the frame of the hit")', async () => {
  const { filmAt, TM2 } = await import('../src/cinema/skillTests/magicVfxStory.js');
  const shot2 = MV.shots.find(s => s.id === 'hit2').subject[0].name;
  // (the blow that puts him down is the last on him: a kick before it, as Balin's on Bog 1, does not end him)
  const blowOn = name => name === shot2 ? TM2.hit : Math.max(...MV.impacts.filter(i => i.to === name).map(i => filmAt(i.t)));
  const list = MV.struckFaces();
  assert.ok(list.length >= 10, `${list.length} men struck down`);
  for (const [name, keys] of list) {
    const pained = keys.find(k => k[1] === 'pained'); assert.ok(pained, `${name}: no pain`);
    const hit = blowOn(name); assert.ok(Number.isFinite(hit), `${name}: no blow on him in the record`);
    const dt = (pained[0] - hit) / F;   // (frames on the film from his blow to his face's turn: the director eases a face over 3 frames)
    assert.ok(dt >= -3 && dt <= 4, `${name}: pained ${dt.toFixed(1)} frames from the frame he is struck (${hit.toFixed(2)} s on the film)`);
  }
  // the shield line's faces change on their own arrows, each to his own feeling (both critics: calm faces in glowhit)
  const glow = MV.glowFaces(), feel = glow.map(([, k]) => k.map(q => q[1]).join(' '));
  assert.equal(new Set(feel).size, glow.length, 'four men, four ways of feeling it');
  for (const [name, keys] of glow) { const hit = blowOn(name); if (!Number.isFinite(hit)) continue; assert.ok(keys.some(k => Math.abs(k[0] - hit) <= 2 * F && k[1] !== 'fierce'), `${name}: his face does not change on the arrow at ${hit.toFixed(2)}`); }
});

// (round 08, the user's note of 2026-11-30 23:55: "the people who are actually in focus should be clear"; CAMERA_SHOTS.md 21, "The few in focus
//  are sharp". The limit is the frames': on round 07's bundle a face blurred by 0.1-0.6 px of 1080 read sharp and one blurred by 2.5 px or more
//  read soft (the Opus critic's sharp.txt against its frames; the user's two examples were 3.2 and 6.7 px). The blur is the one the frame is
//  drawn with (moves.drawnBlur: the renderer's gather blur and the look's far blur), from the shot's own lens, on every other frame.)
test('the few in focus are sharp: every figure a shot is about, in its picture, blurred by under 1 px of 1080 on every frame', async () => {
  const { blurAt } = await import('../src/cinema/skillTests/cameraShotsAttack.js'), { camAxes } = await import('../src/cinema/cineShots.js');
  // (follow: the five shield men cross the lens big and soft in a few frames, the reference's own pass (TT 1:38); its few is the fire)
  const CROSSING = new Set(['follow']), soft = [];
  for (const [i, shot] of MV.shots.entries()) {
    if (FAR.has(shot.id) || CROSSING.has(shot.id)) continue;
    const end = MV.shots[i + 1]?.at ?? CUT.end; MV.cullOf(shot.id);
    for (let t = shot.at + 1e-7; t < end - 1e-6; t += 2 * F) {
      study.renderAt(t); const fs_ = MV.focusSpec[shot.id], allow = fs_?.figsAt ? fs_.figsAt(t) : fs_?.figs; if (allow) for (const f of study.cast) if (f.visible && !allow.includes(f.name)) f.visible = false;
      const c = shot.cam(t, (t - shot.at) / (end - shot.at)); if (!c.lens) continue;
      const ax = camAxes(c), tan = Math.tan(c.fov * Math.PI / 360), d = typeof c.lens.focus === 'number' ? c.lens.focus : c.lens.focus.clone().sub(c.pos).dot(ax.fwd);
      const rk = MV.focusSpec[shot.id]?.rack; if (rk && t >= rk.at - 1e-6 && t < rk.at + rk.frames * F) continue;   // (a rack's own frames: the focus between the two)
      for (const h of MV.fewAt(shot.id, t, c)) { const z = h.p.clone().sub(c.pos).dot(ax.fwd), head = h.w / (2 * z * tan) * 1080; if (head < 18) continue;
        const b = MV.drawnBlur(shot.id, c, z); if (b > 1) soft.push(`${shot.id} ${t.toFixed(2)}: ${h.name} ${b.toFixed(1)} px (head ${head.toFixed(0)} px)`); }
    }
  }
  assert.deepEqual(soft.slice(0, 12), [], `${soft.length} frames with one of the few soft`);
});

// (round 09, both critics: with the few held sharp by stopping down, the army behind them was read and hidden, and the shots of a few were empty
//  fields. The few now stand in one depth band at a low stop, and the battle behind them stays drawn, soft: in each shot of a few on the field,
//  on average at least eight of the battle's men are in the picture)
test('the shots of a few keep the battle behind them: eight or more of its men in the picture, on average', () => {
  const few = ['glowhit', 'galen', 'loose', 'sky', 'land', 'volleys', 'march', 'files', 'grass', 'runners', 'saddle', 'bowled'], thin = [];
  for (const id of few) {
    const i = MV.shots.findIndex(s => s.id === id), shot = MV.shots[i], end = MV.shots[i + 1]?.at ?? CUT.end; let sum = 0, n = 0;
    for (let t = shot.at + 1e-7; t < end - 1e-6; t += 3 * F) { const r = inFocusAt(t); sum += r.drawn; n++; }
    if (sum / n < 8) thin.push(`${id}: ${(sum / n).toFixed(1)}`);
  }
  assert.deepEqual(thin, [], 'shots of a few with the field empty behind them');
});
