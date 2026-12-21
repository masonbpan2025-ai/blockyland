// The battle of Reedford's people (B-10, 2026-12-18): the episode's cast under the names the alliance-rush test's code reads (reedBattle/allyWorld.js). The test's cast is
// already the episode's builders (Chu's bog boatmen, Vira, her attendants, George's Jin: episode 1's; Qi, Luvale: episode 2's); what differs is Haldor, who is the
// episode's `haldorArmour` (castIndex.js: his own face and gear as clips 3-7 make him), armed as the test arms him (the game's golden sword under the guard).
import * as T from 'three';
import * as IF from '../../../../ironFigure.js';
import * as A from '../../../../cineActing.js';
import { createMinecraftSword } from '../../../../minecraftWeapons.js';
import * as K from '../common.js';
import { emptyHands, QI_BOARD } from '../yanBattle/kit.js';
import * as WK from '../westmarchBattle/kit.js';

/** Replace the test's Haldor by the episode's, armed as the test arms him (allianceRushCast.js arm()). Call it as the world's env.dress. */
export async function dressHaldor({ P }) {
  const f = emptyHands(await K.makeFigure('haldorArmour', { name: 'HALDOR' }));
  f.props.weapon = await createMinecraftSword(f.handR, 'golden_sword', { length: 1.05, depth: .06, hand: 'R', metalness: .26, roughness: .62 });
  const tip = new T.Object3D(); tip.position.y = 1.05; f.props.weapon.add(tip); f.props.tip = tip;
  A.gripAtGuard?.(f.props.weapon); IF.wristFists?.(f); f.userData.hand = 'R'; f.userData.carryArms = false; f.userData.kitName = 'haldor';
  if (f.props.cape) f.props.cape.userData.compact = false;
  P.HALDOR = f;
}

/** Bors in the test's Q1's place (Q1 is the Qi swordsman of the roll call and of the board pair Q1 v CL2): the episode's `bors`, his sword (the game's iron one, under the guard) in his right fist and the Qi kite board on his arm, as clip 10 arms him
 *  (westmarchBattle/kit.js). Call it as (part of) the world's env.dress: `env.dress = async env => { await dressHaldor(env); await dressBors(env); }`. (clips 16 and 19; G, 2026-12-20) */
export async function dressBors({ P }) {
  const b = emptyHands(await K.makeFigure('bors', { name: 'Q1' })); await WK.arm(b, 'R', 'iron_sword', 1.0); WK.board(b, QI_BOARD); b.props.shield.userData.face = .185;
  b.userData.carryArms = false; b.userData.kitName = 'bors'; b.userData.hand = 'R'; P.Q1 = b;
}
