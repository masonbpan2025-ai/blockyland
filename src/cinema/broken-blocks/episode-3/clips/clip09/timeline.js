import { sequence } from '../../../../cineShots.js';

// Clip 9's timeline (PLAN row 8, II.1 The Peaceful Village Shattered; B-10, 2026-12-18, the full order). The shots in order (clip09/ANNOTATED_STORY.md has each one's Mark):
//   0.00 peace     children chasing the pig down the cobblestone lane, the lens travelling beside them (CAMERA S7 travel)   3.60 elder     the elder at the square's edge hears it (FACIAL S1: notice, then alarm)
//   5.80 host      the Dire Horde massed before the palisade, the ram at the gate (CROWD S2: the host from behind)         9.00 leader    the Horde's leader lifts his axe and brings it down (ARMY S2's chief)
//  11.40 ram       three blows of the tree-trunk ram (impactCam)    14.10 burst   the third bursts the gate; the crew and the Horde's stream run in through the gateway (round 02, B-11: 2.1 s)                                16.20 yard      the fight-scenes test's Act I, three fights in the yard in one shot (its yard) ...
//  the test's own shots follow at its own seconds (16.20 yard, cutB, whip, boardA, body; 25.80 roof, split, answer, folded: the guards fall), the Horde pouring through the gate behind them
//  31.40 pour      over the square: the Horde fills the lanes, the roofs catch      34.60 burn      a raider with a torch under a burning roof (his line)    37.80 raider    his face
//  41.20 cower     the families stand in the square, the Horde's ring closing in; on "run!" (43.95) they run    44.40 mother    the mother (running in from 42.95, with the others, scattering) stopped by the ring: "Somebody help us!" on her face    48.20 flee      the families keep running, the Horde at their heels: the lens runs ahead of them to the last frame (round 03, B-12)
export const FPS = 30;
const fr = t => Math.round(t * FPS);
//            name       frames (the fights' are the test's own: 70, 58, 56, 38, 66 = 288 = 9.6 s; 60, 38, 34, 36 = 168 = 5.6 s)
export const parts = [
  ['peace', fr(3.6)], ['elder', fr(2.2)], ['host', fr(3.2)], ['leader', fr(2.4)], ['ram', fr(2.7)], ['burst', fr(2.1)],
  ['yard', 70], ['cutB', 58], ['whip', 56], ['boardA', 38], ['body', 66], ['roof', 60], ['split', 38], ['answer', 34], ['folded', 36],
  ['pour', fr(3.2)], ['burn', fr(3.2)], ['raider', fr(3.4)], ['cower', fr(3.2)], ['mother', fr(3.8)], ['flee', fr(4.0)],
];
export const SHOTS = sequence(0, parts.map(([name, frames]) => ({ name, scene: 'battle', frames })), { fps: FPS });
export const CUT = SHOTS.map(s => ({ ...s, id: s.name }));
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
/** The fight-scenes test's clock (its second 0 is the clip's S.yard) and the clip's own events. */
export const T0 = S.yard;
export const E = {
  LEADER_UP: S.leader + .45, LEADER_DOWN: S.leader + 1.35,            // the axe up (the order's top), the axe down (the order's blow)
  BLOWS: [S.ram + .9, S.ram + 2.2, S.burst + .3],                  // the ram's three blows; the third bursts the gate
  BURST: S.burst + .3,
  IGNITE0: S.pour - .6,                                               // the first roof catches; the others follow (clip09.js `ignite`)
  CLOSE: S.cower + .1, FLEE: S.cower + 1.75, RUN: S.cower + 2.75,                          // the ring begins to close in; "run!" (the take's last word of its second phrase, 41.25 + ~2.7): the families run
  BREAK: S.cower + 2.55,                                               // round 04: the families break on the word "run!" (the take's, 43.95): the shout starts the break; E.FLEE (clip 10's own reference) is unchanged
  RAIDER_LINE: S.burn + .2, VILLAGER_LINE: S.raider + 3.45,            // ep3-wm-raider (6.32 s), ep3-wm-villager (5.69 s)
};
const phr = (at, en, zh) => ({ at, en, zh });
export const LINES = [
  { id: 'ep3-wm-raider', who: 'torchman', face: 'torchman', start: E.RAIDER_LINE, en: 'Burn the houses! Take the grain! Nobody\u2019s coming to save these sheep!', zh: '烧了房子！抢光粮食！没人会来救这群待宰的羔羊！',
    parts: [phr(.35, 'Burn the houses!', '烧了房子！'), phr(1.8, 'Take the grain!', '抢光粮食！'), phr(3.57, 'Nobody\u2019s coming to save these sheep!', '没人会来救这群待宰的羔羊！')] },
  { id: 'ep3-wm-villager', who: 'mother', face: 'mother', start: E.VILLAGER_LINE, en: 'The gate is down! They\u2019re burning the granary\u2014run! Somebody help us!', zh: '城门破了！粮仓着火了——快跑！救命啊！',
    parts: [phr(0, 'The gate is down!', '城门破了！'), phr(1.23, 'They\u2019re burning the granary\u2014run!', '粮仓着火了——快跑！'), phr(3.25, 'Somebody help us!', '救命啊！')] },
];
