// Raised locks over the painted hair (src/cinema/cineWardrobe.js layeredHair; film/guides/CAST_DIVERSITY.md section 4).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { layeredHair, HAIR_STYLES } from '../src/cinema/cineWardrobe.js';

const SIZE = [.5, .625, .5];
const figure = () => { const head = new T.Group(); return { head, spec: { head: { size: SIZE } }, props: {} }; };
const points = f => { const p = f.props.layeredHair.children[0].geometry.attributes.position; return Array.from({ length: p.count }, (_, i) => [p.getX(i), p.getY(i), p.getZ(i)]); };

for (const style of Object.keys(HAIR_STYLES)) {
  test(`${style}: covers the 8 columns of each side, clear of the brows, the face's sides and the shoulders`, () => {
    const S = HAIR_STYLES[style]; for (const k of ['front', 'side', 'back']) assert.equal(S[k].reduce((n, [w]) => n + w, 0), 8, k);
    const f = figure(); layeredHair(f, '#3a2416', { style });
    const P = points(f), [hw, hh, hd] = SIZE, row = hh / 10;
    assert.ok(P.every(p => p.every(Number.isFinite)));
    assert.ok(Math.min(...P.filter(p => p[2] < -hd / 2 - .005).map(p => p[1])) >= hh - 3 * row, 'a front lock is lower than the brows');
    assert.ok(Math.min(...P.filter(p => Math.abs(p[0]) > hw / 2 + .005 && p[2] < -.004 - hd / 8).map(p => p[1])) >= hh - 3.2 * row, 'a long side lock beside the face');
    assert.ok(Math.min(...P.map(p => p[1])) > 0, 'below the head');
  });
}
test('it hides under a helmet and shows when the helmet is taken off or hidden', () => {
  const f = figure(), helmet = new T.Group(); f.head.add(helmet); f.props.helmet = helmet;
  const g = layeredHair(f, '#3a2416', { style: 'swept' }), up = () => { f.head.updateMatrixWorld(true); return g.visible; };
  assert.equal(up(), false); helmet.visible = false; assert.equal(up(), true); helmet.visible = true; assert.equal(up(), false);
  new T.Scene().add(helmet); assert.equal(up(), true); f.head.add(helmet); assert.equal(up(), false);
});
test('no style of that name is an error, not a bald head', () => { assert.throws(() => layeredHair(figure(), '#3a2416', { style: 'mohawk' }), /no style/); });
