// The battle of Yan's people (B-07, 2026-12-18): the episode's cast under the names the hammer-and-anvil test's code reads (yanBattle/world.js).
// Each figure is made as the episode makes it (castIndex.js through common.js makeFigure: its look, its acting face, its surfaces); what it holds in its
// hands is taken off, and the test's code arms it as the test does (its sword or axe under the guard, its bow, its board in the fist), so every solve of the
// test (the cuts, the boards, the bows) holds. Boards are the game's shield in each side's colours (episode 2's realmShield: Qi azure and gold; the raiders'
// dark planks, as clip 2's raider carries). Qi's horses (1.42 and Haldor's 1.65) wear the game's horse armour gilded, as the episode's `warhorse`; the raiders'
// mountain horses (1.22) go bare.
import * as R from '../../../../cineRide.js';
import { createMinecraftShield } from '../../../../minecraftWeapons.js';
import { gildBarding } from '../../../episode-2/barding.js';
import * as K from '../common.js';
import { buildClose } from '../../castIndex.js';

export const QI_BOARD = { plankColor: '#2a62c4', plankDark: '#1c4590', trimColor: '#e4b838', rimEdgeColor: '#8a6a1a', handleColor: '#3a2212' };
export const RD_BOARD = { plankColor: '#3a2a22', plankDark: '#241812', trimColor: '#9a9aa2', rimEdgeColor: '#4a4a52', handleColor: '#3a2212' };
const under = (o, a) => { for (; o; o = o.parent) if (o === a) return true; return false; };
/** Take off everything held in a hand (the test's code arms the figure itself). */
export function emptyHands(f) {
  for (const [k, p] of Object.entries(f.props ?? {})) if (p?.isObject3D && (under(p, f.handR) || under(p, f.handL))) { p.removeFromParent(); f.props[k] = null; }
  return f;
}
export function createKit() {
  const made = [];
  const side = (f, s) => { f.userData.side = s; made.push(f); return f; };
  return {
    made,
    /** A lead by his cast id (Haldor, the Chief): his own look; hands emptied. */
    async figure(id, name) { return side(emptyHands(await K.makeFigure(id, { name })), /^raider/.test(id) ? 'rd' : 'qi'); },
    /** A Qi soldier: the archer, the rider or the swordsman of the cast page. A copy's template has no acting face (the copies keep its painted head). */
    async qi(name, { bow = false, rider = false, template = true, seed = 0 } = {}) {
      // (clip 5 round 02, Gemini M-01: a close rider is his own man, episode 2's qiCavalry copy by his seed, his own face; every one was qiCavalry0)
      // (clip 6 round 02, the Opus critic's M-01: a close archer or swordsman likewise, episode 2's seeded qiArcher(k) / qiSwordsman(k): four archers, four faces)
      const f = emptyHands(rider && !template ? await buildClose('qiCavalry0', 1 + seed % 20) : !template ? await buildClose(bow ? 'qiArcher0' : 'qiSwordsman0', 1 + seed % 4)
        : await K.makeFigure(bow ? 'qiArcher0' : rider ? 'qiCavalry0' : 'qiSwordsman0', { name }));
      f.name = name;
      if (template) f.face = null;
      return side(f, 'qi');
    },
    /** A raider as clip 2 makes its axemen: the game's vindicator in a snow cloak. */
    async raider(name, { template = true, seed = 0 } = {}) {
      // (a close raider acts: clip 4 round 02; clip 5 round 02, Gemini M-01: by his seed, his own designed face, the game's illager layout; the entry's had no face)
      const f = emptyHands(template ? await K.makeFigure('raiderVindicator0', { name }) : await buildClose('raiderVindicatorAct', 2 + seed));
      f.name = name;
      if (template) f.face = null;
      f.props ??= {}; f.props.shield = { removeFromParent() {} };   // (the test arms a raider's board only where the kit's raider had a shield: a stand-in it takes off and replaces with the dark board (round 1: the raiders had none))
      return side(f, 'rd');
    },
    /** The game's shield in the figure's side's colours, in its left fist (the test's sizes). */
    board(f, o) { const sh = createMinecraftShield(f.handL, { ...o, ...(f.userData?.side === 'rd' ? RD_BOARD : QI_BOARD) }); sh.userData.mcShield = true; return sh; },
    /** The game's horse; Qi's in the game's horse armour, gilded. */
    horse(o) { const qi = (o.size ?? 1.42) >= 1.4, h = R.createRideHorse(qi ? { ...o, armour: true } : o); if (qi) { try { gildBarding(h); } catch (e) { console.error('gildBarding', e); } } return h; },
  };
}
