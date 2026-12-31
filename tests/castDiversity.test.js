// Who looks like whom (src/cinema/castChecks.js alikePairs; film/guides/CAST_DIVERSITY.md): the rule on plain looks.
import test from 'node:test';
import assert from 'node:assert/strict';
import { alikePairs, lookApart } from '../src/cinema/castChecks.js';

const look = o => ({ head: 'bare', hair: '#2a1a12', cut: 'short', facial: 'moustache', robe: '#2a5ab0', skin: '#c48a66', tall: 1, wide: .5, worn: '', ...o });
const man = (id, o, group = 'court') => ({ id, group, one: id, look: look(o) });

test('another shade of robe is not another man; a hat, a beard and a robe are', () => {
  assert.deepEqual(lookApart(look({}), look({ robe: '#2f60b8' })), []);
  assert.equal(alikePairs([man('a', {}), man('b', { robe: '#2f60b8' })]).length, 1);
  assert.equal(alikePairs([man('a', {}), man('b', { head: 'hat', facial: 'beard full', robe: '#8e3a26' })]).length, 0);
});
test('two of the seven features are too few, and the pair says which', () => {
  const [p] = alikePairs([man('duke', {}), man('sorin', { facial: 'none', robe: '#a8502a' })]);
  assert.deepEqual(p.apart, ['facial hair', 'robe']);
});
test('uniforms, one person in two dresses, the game\'s mobs and strangers of two crowds are left out', () => {
  assert.equal(alikePairs([man('guard0', { head: 'helmet' }), man('guard1', { head: 'helmet' })]).length, 0);
  assert.equal(alikePairs([{ ...man('haldor', {}), one: 'haldor' }, { ...man('haldorRedBow', {}), one: 'haldor' }]).length, 0);
  assert.equal(alikePairs([man('mob0', { robe: null }), man('mob1', { robe: null })]).length, 0);
  assert.equal(alikePairs([man('mason0', {}, 'Qi'), man('farmer0', {}, 'Westmarch')]).length, 0);
});
test('two named people are compared whatever their groups', () => {
  assert.equal(alikePairs([man('haldor', {}, 'Qi'), man('lucian', {}, 'Luvale')]).length, 1);
});
