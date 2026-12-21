// A lens that shakes as no camera does (src/cinema/cineJitter.js lensJitter, the scout's JITTER). The user, 2026-12-16,
// on Broken Blocks episode 2, clip 15's rout: "the camera shakes in an unnatural way here" (NOTES B-40): the lens
// followed a median of the running men taken afresh every frame, and the median hopped from man to man.
// The lenses here are made as the films make them: a dolly and a whip eased by smoothstep, a follower of a median whose
// set of men changes, and src/cinema/cineCamera.js impactCam's own shake on a still lens.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { lensJitter, turnOf, JITTER } from '../src/cinema/cineJitter.js';
import { impactCam } from '../src/cinema/cineCamera.js';

const FPS = 30, ease = u => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); };
const V = a => new T.Vector3(...a);
/** A track as film/scripts/lensPass.mjs reads it: shots [{ at, end, name, cam: t => { pos, look, fov, roll? } }]. */
function track(shots, { depth = null, impacts = [], allow = [] } = {}) {
  const out = { fps: FPS, shots: shots.map(({ at, end, name }) => ({ at, end, name })), t: [], shot: [], pos: [], quat: [], fov: [], depth: [], impacts, allow };
  const cam = new T.PerspectiveCamera(40, 16 / 9, .1, 1000), end = shots.at(-1).end;
  for (let k = 0; k <= Math.round(end * FPS); k++) {
    const t = k / FPS, s = shots.findLastIndex(x => t >= x.at - 1e-9), c = shots[s].cam(t);
    cam.position.copy(c.pos); cam.lookAt(c.look); if (c.roll) cam.rotateZ(c.roll); cam.updateMatrixWorld();
    out.t.push(t); out.shot.push(s); out.pos.push(cam.position.toArray()); out.quat.push(cam.quaternion.toArray()); out.fov.push(c.fov); out.depth.push(depth);
  }
  return out;
}

describe('turnOf', () => {
  it('a 10 degree turn about the vertical is 10 degrees about y', () => {
    const q0 = new T.Quaternion(), q1 = new T.Quaternion().setFromAxisAngle(V([0, 1, 0]), 10 * Math.PI / 180);
    const w = turnOf(q0.toArray(), q1.toArray());
    assert.ok(Math.abs(w[1] * 180 / Math.PI - 10) < 1e-6 && Math.abs(w[0]) < 1e-9 && Math.abs(w[2]) < 1e-9);
  });
});

describe('lensJitter: smooth moves are clean', () => {
  it('a dolly of 3 m eased over 2 s, a whip-pan of 30 degrees in 6 frames, a swoop of 4 m in 5 frames, a slow zoom', () => {
    const r = lensJitter(track([
      { at: 0, end: 3, name: 'dolly', cam: t => ({ pos: V([3 * ease((t - .5) / 2), 1.6, 6]), look: V([0, 1.4, 0]), fov: 40 }) },
      { at: 3, end: 5, name: 'whip', cam: t => { const a = 30 * Math.PI / 180 * ease((t - 3.8) / .2); return { pos: V([0, 1.6, 6]), look: V([6 * Math.sin(a), 1.5, 6 - 6 * Math.cos(a)]), fov: 38 }; } },
      { at: 5, end: 7, name: 'swoop', cam: t => ({ pos: V([4 * ease((t - 6) / (5 / FPS)), 1.6 + 2 * ease((t - 6) / (5 / FPS)), 8]), look: V([0, 1.2, 0]), fov: 42 }) },
      { at: 7, end: 9, name: 'zoom', cam: t => ({ pos: V([0, 1.6, 9]), look: V([0, 1.5, 0]), fov: 44 - 10 * ease((t - 7) / 2) }) },
    ], { depth: 6 }));
    assert.deepEqual(r.found.map(s => s.name), []);
    assert.deepEqual(r.shots.flatMap(s => s.jolt).length, 0);
    assert.ok(r.shots[0].judged > 80, 'the dolly is judged');
  });
});

describe('lensJitter: a follower of a median that hops is JITTER', () => {
  // the rout: nine men running at 5.6 m/s, 1.5 m apart; the rearmost two drop in and out of the set the lens takes its
  // median of (a man at the picture's edge, one who falls), so the median hops 0.75 m back and forth; a high wide lens
  // 30 m off follows it
  const medianAt = (t, apart = 1.5) => { const f = Math.round(t * FPS), set = Array.from({ length: 9 }, (_, k) => k * apart).filter((x, k) => k > 1 || Math.sin(f * 1.7 + k) > .2).map(x => x + 5.6 * t).sort((a, b) => a - b); return set[set.length >> 1]; };
  const rout = apart => [{ at: 0, end: 2.6, name: 'rout', cam: t => { const m = medianAt(t, apart); return { pos: V([m - 4, 18, 26]), look: V([m, 0, 0]), fov: 46 }; } }], shots = rout(1.5);
  it('found, with its jerks and their size in the picture', () => {
    const r = lensJitter(track(shots, { depth: 32 }));
    assert.deepEqual(r.found.map(s => s.name), ['rout']);
    const s = r.found[0];
    assert.ok(s.events.length >= 4, `${s.events.length} jerks`);
    assert.ok(s.place >= 50 && s.screen >= 1, `${s.place} cm/frame^2, ${s.screen}% of the picture`);
    assert.match(s.why, /jerks in/);
  });
  it('a declared hand-held stretch (pilot.lensAllow) is not judged', () => {
    const r = lensJitter(track(shots, { depth: 32, allow: [{ from: 0, to: 2.6, why: 'a hand-held run' }] }));
    assert.deepEqual(r.found, []);
  });
  it('the limit is a share of the picture: hops of 2-4 cm at 32 m (0.1% of the picture) are under it', () => {
    const r = lensJitter(track(rout(.02), { depth: 32 }));
    assert.deepEqual(r.found, []); assert.deepEqual(r.shots[0].events, []);
    assert.ok(JITTER.screen === .6);
  });
});

describe('lensJitter: impactCam\'s shake is clean', () => {
  const base = () => ({ pos: V([0, 1.5, 5]), look: V([0, 1.3, 0]), fov: 40 });
  const hits = [{ t: .6, weight: 3, at: [0, 1.2, 0] }, { t: 1.5, weight: 2, at: [0, 1.2, 0] }, { t: 1.9, weight: 2, res: 'block', at: [0, 1.2, 0] }, { t: 2.8, weight: 3, dir: [1, 0, 0], at: [0, 1.2, 0] }];
  const shot = () => [{ at: 0, end: 4, name: 'blows', cam: impactCam(base, hits.map(h => ({ ...h, at: V(h.at), ...(h.dir ? { dir: V(h.dir) } : {}) }))) }];
  it('the shake shows as spikes: its blows, if not recognised, would be jerks', () => {
    const r = lensJitter(track(shot(), { depth: 5 }), { shakeFit: 2 });   // (no fit can pass: only the punch-in recognises)
    const s = r.shots[0];
    assert.ok(s.shake.length + s.events.length >= 4, `${s.shake.length} shakes, ${s.events.length} jerks`);
  });
  it('with its blows declared (pilot.impacts()): nothing judged in them', () => {
    const r = lensJitter(track(shot(), { depth: 5, impacts: hits.map(h => ({ t: h.t })) }));
    assert.deepEqual(r.found, []); assert.deepEqual(r.shots[0].events, []); assert.deepEqual(r.shots[0].shake, []);
  });
  it('with none declared (an episode\'s clip): each blow recognised as impactCam\'s, by its punch-in or its fit; no finding', () => {
    const r = lensJitter(track(shot(), { depth: 5 })), s = r.shots[0];
    assert.deepEqual(r.found, []);
    assert.deepEqual(s.events, [], JSON.stringify(s.events));
    assert.ok(s.shake.length >= 4, `${s.shake.length} shakes`);
    assert.ok(s.shake.some(e => e.by === 'punch'), 'a heavy blow punches in');
    assert.ok(s.shake.some(e => e.by === 'fit' || e.by === 'ring'), 'the blocked one (no punch) by its kick');
  });
});

describe('lensJitter: a cut inside a shot', () => {
  it('a lens that jumps 3 m in one frame inside a shot is a JUMP note, not a finding', () => {
    const r = lensJitter(track([{ at: 0, end: 3, name: 'reframe', cam: t => ({ pos: V([t < 1.5 ? 0 : 3, 1.6, 6 - .2 * t]), look: V([0, 1.4, 0]), fov: 40 }) }], { depth: 6 }));
    assert.deepEqual(r.found, []);
    assert.equal(r.shots[0].jumps.length, 1);
    assert.ok(Math.abs(r.shots[0].jumps[0].move - 3) < .05);
  });
});

describe('lensJitter: STOP, a travelling lens that stops dead', () => {
  // clip 15's struck as the user found it (2026-12-16): a lens travelling at 17.5 m/s along a rider 8 m off stops within
  // two frames (58.5, 29.4, 0.2 cm a frame); fixed, it brakes over 12 frames. And thru, a planned travelling pass from 8
  // to 29 m/s and back, eased: changes up to 3.3 m/s a frame, never stopped
  const runTo = (t, stop, brake) => { // the distance gone at t: 17.5 m/s until `stop`, then braked over `brake` s (eased), then still
    if (t <= stop) return 17.5 * t;
    if (!brake) { const k = Math.round((t - stop) * FPS); return 17.5 * stop + [0, .585, .879, .881][Math.min(3, k)]; }
    const u = Math.min(1, (t - stop) / brake); return 17.5 * stop + 17.5 * brake * (u - u * u / 2);   // (speed falling evenly to 0)
  };
  const shotOf = (stop, brake) => [{ at: 0, end: 3, name: 'struck', cam: t => { const x = runTo(t, stop, brake); return { pos: V([x, 1.8, 8]), look: V([x, 1.4, 0]), fov: 40 }; } }];
  it('found: 17.5 m/s to rest in two frames after a second of steady travel', () => {
    const r = lensJitter(track(shotOf(1.5, 0), { depth: 8 })), s = r.shots[0];
    assert.deepEqual(r.stopped.map(x => x.name), ['struck']);
    assert.equal(s.stops.length, 1); assert.equal(s.stops[0].kind, 'stop');
    assert.ok(s.stops[0].speeds[0] > 15 && s.stops[0].speeds.at(-1) < 1, JSON.stringify(s.stops[0]));
    assert.match(s.whyStop, /stops within 2 frames/);
  });
  it('clean: the same lens braked over 12 frames', () => {
    assert.deepEqual(lensJitter(track(shotOf(1.5, 12 / FPS), { depth: 8 })).stopped, []);
  });
  it('clean: a planned pass from 8 to 29 m/s and back, eased', () => {
    const v = t => 8 + 21 * Math.sin(Math.PI * Math.min(1, Math.max(0, (t - .5) / 2))) ** 2, x = []; for (let k = 0, s = 0; k <= 3 * FPS; k++) { x.push(s); s += v(k / FPS) / FPS; }
    const r = lensJitter(track([{ at: 0, end: 3, name: 'thru', cam: t => { const p = x[Math.round(t * FPS)]; return { pos: V([p, 2, 12]), look: V([p + 4, 1.2, 0]), fov: 44 }; } }], { depth: 12 }));
    assert.deepEqual(r.stopped, []); assert.deepEqual(r.found, []);
  });
  it('found: a START, from rest to 17.5 m/s within two frames', () => {
    const r = lensJitter(track([{ at: 0, end: 3, name: 'off', cam: t => { const x = 17.5 * Math.max(0, t - 1); return { pos: V([x, 1.8, 8]), look: V([x, 1.4, 0]), fov: 40 }; } }], { depth: 8 }));
    assert.deepEqual(r.stopped.map(x => x.name), ['off']); assert.equal(r.shots[0].stops[0].kind, 'start');
  });
});
