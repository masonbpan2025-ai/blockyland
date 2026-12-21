// "No two people share a face" (the user's rule; round 4, 2026-12-17). A film that needs four archers or five shield men in one shot must not build
// them all from one cast id: the cast index has one entry per kind (qiArcher0, westmarchGuard0, ...), and a face is designed by the figure's NAME
// at dressing (ep2Face / ep3Face: `qiArcher3` is a different man from `qiArcher0`, apart from all the others). makeVariant builds the cast's
// entry for a kind with the kit's k-th figure, dressed as the cast page dresses it, then names it for the film.
import { CAST, buildEntry } from '../castIndex.js';
import * as E3 from '../cast.js';
import * as E2c from '../../episode-2/cast.js';
import * as RC from '../../../reedfordCast.js';
import * as C1 from '../../../brokenCastGemini4.js';

const KIT_PROPS = ['sword', 'axe', 'trident', 'dagger', 'daggerL', 'daggerR', 'shield', 'bow', 'spear'];
const bare = f => { for (const k of KIT_PROPS) if (f.props?.[k]) { f.props[k].removeFromParent(); f.props[k] = null; } return f; };
/** The kit's k-th figure of each kind of the cast index. */
export const MAKE = {
  westmarchGuard: k => E3.realmGuard('westmarch', k), qiSwordsman: k => E2c.qiSwordsman(k), qiArcher: k => E2c.qiArcher(k), qiCavalry: k => E2c.qiCavalry(k), luShield: k => E2c.luShield(k),
  sorrelSoldier: k => E2c.sorrelSoldier(k), chuShaman: k => RC.chuShaman(k), chuSwordsman: k => bare(C1.bogBoatman(k)),
};
/** A figure of `kind` (a cast id without its 0) in its k-th variant, named `name`. */
export async function makeVariant(kind, k, name) {
  const base = CAST.find(e => e.id === kind + '0'); if (!base) throw new Error(`makeVariant: no cast entry ${kind}0`);
  const make = MAKE[kind]; if (!make) throw new Error(`makeVariant: no maker for ${kind}`);
  const entry = { ...base, make: () => make(k) }; delete entry.archer;
  const { figure } = await buildEntry(entry);
  figure.name = name; figure.userData.variant = `${kind}${k}`;
  return figure;
}
