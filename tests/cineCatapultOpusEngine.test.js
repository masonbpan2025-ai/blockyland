// The catapult's arm swings from its rest to the crossbar without passing through its own frame, and so does the boulder in its cup.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { engineParts, PIVOT_Y } from '../src/cinema/cineCatapultOpusEngine.js';
import { ARM } from '../src/cinema/cineCatapultOpusFlight.js';

const parts = engineParts();
const boxes = set => Object.entries(set).flatMap(([kind, list]) => list.map((g, i) => {
  const p = g.attributes.position, seen = new Map(); for (let k = 0; k < p.count; k++) seen.set([p.getX(k), p.getY(k), p.getZ(k)].map(v => v.toFixed(4)).join(), new T.Vector3().fromBufferAttribute(p, k));
  return { name: `${kind} ${i}`, v: [...seen.values()], mid: [...seen.values()].reduce((s, v) => s.add(v), new T.Vector3()).divideScalar(seen.size) };
}));
/** The three edge directions of a box from its eight corners. */
const axes = v => { const e = v.slice(1).map(q => q.clone().sub(v[0])).sort((a, b) => a.length() - b.length()), out = [e[0].clone().normalize()]; for (const q of e) { if (out.length === 3) break; if (out.every(a => Math.abs(a.dot(q.clone().normalize())) < .02)) out.push(q.clone().normalize()); } return out; };
const depth = (a, b) => { let least = Infinity; const A = axes(a), B = axes(b); for (const n of [...A, ...B, ...A.flatMap(x => B.map(y => x.clone().cross(y))).filter(x => x.length() > 1e-3).map(x => x.normalize())]) { let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9; for (const p of a) { const d = p.dot(n); a0 = Math.min(a0, d); a1 = Math.max(a1, d); } for (const p of b) { const d = p.dot(n); b0 = Math.min(b0, d); b1 = Math.max(b1, d); } least = Math.min(least, Math.min(a1, b1) - Math.max(a0, b0)); } return least; };
const turned = (v, th) => v.map(p => p.clone().applyAxisAngle(new T.Vector3(1, 0, 0), -th).add(new T.Vector3(0, PIVOT_Y, 0)));

test('the arm clears its frame over the whole stroke and ends against the crossbar\'s pad (hide, which gives)', () => {
  const frame = boxes(parts.frame).filter(f => Math.hypot(f.mid.y - PIVOT_Y, f.mid.z) > .3), arm = boxes(parts.arm).filter(b => b.mid.z > 1.5), N = 40; // (not the axle and the rope wound on it: there the arm sits)
  for (let i = 0; i <= N; i++) { const th = ARM.rest + (ARM.stop - ARM.rest) * i / N; for (const a of arm) { const v = turned(a.v, th); for (const f of frame) { const d = depth(v, f.v); assert.ok(d < (f.name === 'hide 0' ? .16 : .05), `arm ${a.name} is ${d.toFixed(2)} m in frame ${f.name} at ${(th * 57.3).toFixed(0)} degrees`); } } }
});
test('the boulder in the cup clears the frame over the whole stroke', () => {
  const frame = boxes(parts.frame), r = 1.15; for (let i = 0; i <= 40; i++) { const th = ARM.rest + (ARM.stop - ARM.rest) * i / 40, [c] = turned([new T.Vector3(0, ARM.off, ARM.r)], th);
    for (const f of frame) { const ax = axes(f.v), d = c.clone().sub(f.mid), out = new T.Vector3(); for (const n of ax) { const h = Math.max(...f.v.map(p => Math.abs(p.clone().sub(f.mid).dot(n)))), x = d.dot(n); out.addScaledVector(n, Math.max(0, Math.abs(x) - h)); } assert.ok(out.length() > r - .02, `boulder in frame ${f.name} at ${(th * 57.3).toFixed(0)}`); } }
});
