// The faces of The Hammer and Anvil as data (film/guides/tests/ARMY_RUSH_BATTLE/ANNOTATED_STORY.md, sections 2.10, 4 and
// 5.3): one script for the film; every full figure is in its cast by the name the plan uses (HALDOR, CHIEF, QF1-QF9,
// RF1-RF14, CAP, AR1-AR4, QC, RC, QR1-QR5, RR1-RR3, HA1-HA3, RV, TURNER, BW, D1q ... D5r), and each line
// "second: emotion" of a shot's table in section 4 is one beat here. Emotions are cineFaceAct.EMOTIONS' names.
//   - a figure gets a `snap` beat on the first frame of every shot it is in (a beat on a cut), and `look: null` when its
//     look target is behind it; a beat inside a blow or a draw has `blink: false`
//   - `resolve` reads as a smirk on a man drawing a bow or taking a blow on his board: `fury` there
//   - a man struck shows it from the frame after the hit (`surprise` for 2 frames, then `pain`) until he lies still
//     (`asleep`); a man who strikes shows the effort from his wind-up (`fury`, then `shout`)
// The riders of the pool (QR1-QR5, RR1-RR3) play the plan's parts shot by shot: the film says which pool rider plays
// which (`roles`), since a mount is taken by the coat of the copy it stands in for.
// The close fights' faces are the sword-fight test's own beats (hammerAnvilDuels.js: `duels`), on each pair's own clock.

/** The face each figure wears before its first beat. */
export const OPENING = { HALDOR: 'calm', CHIEF: 'contempt', CAP: 'notice', QC: 'resolve', RC: 'fury', TURNER: 'resolve', BW: 'alarm', RV: 'fear' };

/**
 * faceBeats({ ST (each shot's first second), GY, v (x, y, z -> Vector3), roles, times, duels }) -> [{ t, who, emotion, look?, snap?, blink? }]
 *   roles  { hammerCharge: [five names, the lens's first], cavClash: { QR1, RR1, RR2, QR2, QR3 }, saddleCut: { QR1 }, bowl: { QR2 }, pullUp: { QR3, QR4 },
 *            chaseHit: { RR3 }, lastOfRout: [names of the riders behind] }: a part nobody plays is left out
 *   times  { firstStruck (s: the arrow in RF5), secondStruck (RF12), joust (the blow), joustStill, clashA, clashB, chaseHit, chaseStill, cut, cutStill, bowl, bowlStill,
 *            releases1: [AR1..AR4], releases2: [AR1..AR4] }
 */
export function faceBeats({ ST, GY = 3, v, roles = {}, times = {}, duels = [] }) {
  const P = (x, y, z) => v(x, GY + y, z), F = 1 / 30, out = [], last = {};
  const RAIDERS = z => P(12, 1.6, z), QI_HOST = P(-27.5, 2.9, 0), WEST_SKY = (x, z) => P(x - 14, 13, z), RIDERS_AT = P(25, 2.5, 45);
  /** rows: [t, emotion | null (keep the last), options] for one figure; `null` as a name leaves the row out (a part nobody plays). */
  const say = (who, rows) => { if (!who) return; for (const [t, emotion, o = {}] of rows) { const e = emotion ?? last[who] ?? 'resolve'; last[who] = e; out.push({ t, who, emotion: e, ...o }); } };
  const snap = { snap: true }, hard = { blink: false };
  // ---- Act I
  say('HALDOR', [[ST.haldorFace, 'calm', { ...snap, ...hard, look: P(12, 1.6, -3) }]   /* (the builder: the plan's (12, -22) turns his face 93 degrees from its sun: black. From the middle of their line to its south end his face keeps the light) */, [ST.haldorFace + .4, null, { look: P(12, 1.6, 22), ...hard }], [ST.haldorFace + .63, 'resolve', hard],
    [ST.order, 'resolve', { ...snap, look: P(12, 1.6, 6) }], [ST.order + .4, 'fury', hard], [ST.order + .6, 'shout', hard], [ST.order + 1.15, 'fury', hard], [ST.order + 1.45, 'shout', { ...hard, look: P(12, 1.6, 0) }]]);
  say('QF1', [[ST.order, 'notice', { ...snap, look: 'HALDOR' }], [ST.order + .85, 'fury', hard], [ST.order + 1.02, 'shout', hard], [ST.order + 1.5, 'resolve', { look: RAIDERS(-6) }]]);
  say('QF2', [[ST.order, 'resolve', { ...snap, look: RAIDERS(4) }], [ST.order + .8, null, { look: 'HALDOR' }], [ST.order + 1.15, 'shout', hard], [ST.order + 1.65, 'fury', { look: RAIDERS(2) }]]);
  say('QF3', [[ST.order, 'notice', { ...snap, look: 'HALDOR' }], [ST.order + .8, 'shout', hard], [ST.order + 1.3, 'fury', { look: RAIDERS(-2) }]]);
  say('QF4', [[ST.order, 'doubt', { ...snap, look: RAIDERS(8) }], [ST.order + .9, 'notice', { look: 'HALDOR' }], [ST.order + 1.35, 'resolve'], [ST.order + 1.6, 'shout', hard]]);
  say('CHIEF', [[ST.chief, 'contempt', { ...snap, look: QI_HOST }], [ST.chief + .33, 'fury', hard], [ST.chief + .63, 'shout', hard], [ST.chief + 1.25, 'fury']]);
  say('RF1', [[ST.chief, 'doubt', { ...snap, look: 'CHIEF' }], [ST.chief + .9, 'resolve', { look: QI_HOST }]]);
  say('RF2', [[ST.chief, 'resolve', { ...snap, look: QI_HOST }], [ST.chief + .75, 'fury']]);
  say('RF3', [[ST.chief, 'notice', { ...snap, look: QI_HOST }], [ST.chief + .85, 'resolve']]);
  say('RF4', [[ST.chief, 'fear', { ...snap, look: QI_HOST }], [ST.chief + 1.05, 'resolve']]);
  say('QF5', [[ST.stepOff, 'resolve', { ...snap, look: null }]]);
  say('QF6', [[ST.stepOff, 'fury', { ...snap, look: null }], [ST.stepOff + .53, 'shout', hard]]);
  say('QF7', [[ST.stepOff, 'resolve', { ...snap, look: null }], [ST.stepOff + .2, 'fury']]);
  say('QF8', [[ST.stepOff, 'notice', { ...snap, look: null }], [ST.stepOff + .35, 'resolve']]);
  say('QF9', [[ST.stepOff, 'doubt', { ...snap, look: null }], [ST.stepOff + .6, 'resolve']]);
  // ---- Act II: the archers and their captain (no `resolve` on a man who draws)
  say('CAP', [[ST.archersReady, 'notice', { ...snap, look: null }], [ST.archersReady + .27, 'fury', hard], [ST.archersReady + .42, 'shout', hard], [ST.archersReady + .75, 'fury'],
    [ST.firstVolley, 'fury', snap], [ST.firstVolley + .3, 'shout', hard], [ST.firstVolley + .85, 'notice', { look: P(-20, 14, 26) }],
    [ST.archersOrder, 'fury', { ...snap, look: null }], [ST.archersOrder + .13, 'shout', hard], [ST.archersOrder + .6, 'notice', { look: P(-5, 14, 26) }], [ST.archersOrder + 1.1, 'fury', { look: null }], [ST.archersOrder + 1.25, 'shout', hard]]);
  const R1 = times.releases1 ?? [], R2 = times.releases2 ?? [];
  say('AR1', [[ST.archersReady, 'notice', { ...snap, look: null }], [ST.archersReady + .6, 'fury', hard], [ST.firstVolley, 'notice', snap], [ST.firstVolley + .4, 'fury', hard], [(R1[0] ?? ST.firstVolley + .8) + .25, 'notice']]);
  say('AR2', [[ST.archersReady, 'fury', { ...snap, look: null }], [ST.firstVolley, 'fury', snap], [(R1[1] ?? ST.firstVolley + .6) + .25, 'notice']]);
  say('AR3', [[ST.archersReady, 'notice', { ...snap, look: null }], [ST.archersReady + .85, 'fury', hard], [ST.firstVolley, 'fury', snap], [(R1[2] ?? ST.firstVolley + .7) + .25, 'notice']]);
  say('AR4', [[ST.archersReady, 'doubt', { ...snap, look: null }], [ST.archersReady + .5, 'notice'], [ST.firstVolley, 'notice', snap], [ST.firstVolley + .5, 'fury', hard], [(R1[3] ?? ST.firstVolley + .9) + .25, 'notice']]);
  ['AR1', 'AR2', 'AR3', 'AR4'].forEach((n, k) => say(n, [[ST.archersOrder, 'fury', { ...snap, look: null }], [(R2[k] ?? ST.archersOrder + .5) + .25, 'notice'], [(R2[k] ?? ST.archersOrder + .5) + .95, 'fury', hard]]));
  // the anvil at the double
  say('QF5', [[ST.anvilMarch, 'fury', snap]]);
  say('QF6', [[ST.anvilMarch, 'resolve', snap], [ST.anvilMarch + .25, 'shout', hard], [ST.anvilMarch + .8, 'fury']]);
  say('QF7', [[ST.anvilMarch, 'resolve', snap]]);
  say('QF8', [[ST.anvilMarch, 'resolve', snap], [ST.anvilMarch + .67, 'notice', { look: P(-22, 14, 28) }], [ST.anvilMarch + 1.13, 'resolve', { look: null }]]);
  say('QF9', [[ST.anvilMarch, 'fury', snap], [ST.anvilMarch + 1.0, 'shout', hard]]);
  // under the first volley
  const h1 = times.firstStruck ?? ST.volleyLands + 26 * F;
  say('RF5', [[ST.volleyLands, 'fear', { ...snap, look: WEST_SKY(12, 31) }], [ST.volleyLands + .6, 'notice'], [h1 + F, 'surprise', { ...hard, look: null }], [h1 + 3 * F, 'pain', hard], [h1 + .53, 'asleep']]);
  say('RF6', [[ST.volleyLands, 'fear', { ...snap, look: WEST_SKY(12, 31) }], [h1 + .1, 'alarm', { ...hard, look: 'RF5' }], [h1 + .38, 'fear'], [ST.peek, 'fear', { ...snap, look: 'RF5' }], [ST.peek + .53, 'resolve', { look: P(-14, 1.6, 30) }]]);
  say('RF7', [[ST.volleyLands, 'resolve', { ...snap, look: WEST_SKY(12, 31) }], [ST.volleyLands + .7, 'fury', hard], [ST.volleyLands + 1.05, 'shout', hard], [ST.peek, 'fear', { ...snap, look: null }], [ST.peek + .47, 'notice', { look: P(-14, 1.6, 30) }], [ST.peek + .67, 'fury']]);
  say('RF8', [[ST.volleyLands, 'alarm', { ...snap, look: WEST_SKY(12, 31) }], [ST.volleyLands + 1.0, 'fear'], [ST.peek, 'fear', snap]]);
  say('RF9', [[ST.volleyLands, 'fury', { ...snap, look: WEST_SKY(12, 31) }], [ST.volleyLands + .8, 'resolve']]);
  // the champions
  const tj = times.joust ?? ST.champPass + 7 * F;
  say('QC', [[ST.champOut, 'resolve', { ...snap, look: P(34, 2.2, 53.8) }], [ST.champOut + .6, 'fury', hard], [ST.champOut + 1.05, 'shout', hard], [ST.champsClose, 'fury', snap], [ST.champsClose + .5, 'shout', hard], [ST.champPass, 'shout', { ...snap, look: null }], [tj + .5, 'fury']]);
  say('RC', [[ST.champsClose, 'fury', { ...snap, look: 'QC' }], [ST.champFace, 'fury', { ...snap, look: 'QC' }], [ST.champFace + .5, 'resolve', hard], [ST.champFace + .8, 'alarm', hard], [ST.champPass, 'alarm', snap], [tj + F, 'surprise', { ...hard, look: null }], [tj + 4 * F, 'pain', hard],
    [ST.champFall, 'pain', snap], [(times.joustStill ?? ST.champFall + .75), 'asleep']]);
  // the hammer's charge: each his own
  { const H = roles.hammerCharge ?? [], c = ST.hammerCharge;
    say(H[0], [[c, 'fury', { ...snap, look: null }], [c + .37, 'shout', hard]]); say(H[1], [[c, 'fury', { ...snap, look: null }]]); say(H[2], [[c, 'resolve', { ...snap, look: null }], [c + .5, 'shout', hard]]); say(H[3], [[c, 'notice', { ...snap, look: null }], [c + .3, 'fury']]); say(H[4], [[c, 'fury', { ...snap, look: null }]]); }
  // through each other
  { const C = roles.cavClash ?? {}, c = ST.cavClash, a = times.clashA ?? c + 9 * F, b = times.clashB ?? c + 20 * F;
    say(C.QR1, [[c, 'fury', { ...snap, look: null }], [a - .1, 'shout', hard], [a + .2, 'fury']]);
    say(C.RR1, [[c, 'fury', { ...snap, look: C.QR1 ?? null }], [a + F, 'surprise', { ...hard, look: null }], [a + 3 * F, 'pain', hard], [a + 1.0, 'asleep']]);
    say(C.RR2, [[c, 'fury', { ...snap, look: null }], [b - .1, 'shout', hard]]);
    say(C.QR2, [[c, 'resolve', { ...snap, look: null }], [b - .12, 'alarm', hard], [b + F, 'pain', hard], [b + 1.0, 'asleep']]);
    say(C.QR3, [[c, 'shout', { ...snap, look: null }]]); }
  // the horse-archers; the raider shot from his saddle
  const th = times.chaseHit ?? ST.chaseHit + 5 * F;
  say('HA1', [[ST.raiderBreak, 'resolve', { ...snap, look: null }], [ST.raiderBreak + .47, 'fury', { ...hard, look: 'RV' }], [ST.chaseDraw, 'fury', { ...snap, ...hard, look: 'RV' }], [ST.chaseDraw + .73, 'notice', hard], [ST.chaseDown, 'fury', { ...snap, look: null }]]);
  say('HA2', [[ST.raiderBreak, 'notice', { ...snap, look: 'RV' }], [ST.raiderBreak + .4, 'fury'], [ST.chaseDraw, 'fury', snap], [ST.chaseDown, 'fury', { ...snap, look: null }]]);
  say('HA3', [[ST.raiderBreak, 'fury', { ...snap, look: null }], [ST.raiderBreak + .27, 'shout', hard], [ST.chaseDown, 'fury', snap]]);
  say('RV', [[ST.chaseHit, 'fear', { ...snap, look: 'HA1' }], [th + F, 'surprise', { ...hard, look: null }], [th + 3 * F, 'pain', hard], [ST.chaseDown, 'pain', snap], [(times.chaseStill ?? ST.chaseDown + .55), 'asleep']]);
  say(roles.chaseHit?.RR3, [[ST.chaseHit, 'fear', { ...snap, look: null }], [th + .13, 'alarm', { ...hard, look: 'RV' }]]);
  // ---- Act III: under the second volley
  const h2 = times.secondStruck ?? ST.volley2Lands + 45 * F, v2 = ST.volley2Lands;
  say('RF10', [[v2, 'fear', { ...snap, look: WEST_SKY(12, -21) }], [h2 + .1, 'alarm', hard]]);
  say('RF11', [[v2, 'alarm', { ...snap, look: WEST_SKY(12, -21) }], [h2 + .13, 'fear', { ...hard, look: 'RF12' }]]);
  say('RF12', [[v2, 'fury', { ...snap, look: WEST_SKY(12, -21) }], [v2 + .95, 'shout', { ...hard, look: 'RF11' }], [h2 + F, 'surprise', { ...hard, look: null }], [h2 + 3 * F, 'pain', hard], [h2 + .45, 'asleep']]);
  say('RF13', [[v2, 'resolve', { ...snap, look: WEST_SKY(12, -21) }], [h2 + .1, 'fury', hard]]);
  say('RF14', [[v2, 'notice', { ...snap, look: WEST_SKY(12, -21) }], [v2 + .8, 'fury'], [h2 + .17, 'shout', hard]]);
  // single men meet: each his war cry on his own frame (the close fights' own beats follow)
  { const m = ST.footMeet; say('D1q', [[m, 'fury', { ...snap, look: 'D1r' }], [m + .23, 'shout', hard]]); say('D4q', [[m, 'fury', { ...snap, look: 'D4r' }], [m + .32, 'shout', hard]]);
    say('D1r', [[m, 'fury', { ...snap, look: 'D1q' }], [m + .3, 'shout', hard]]); say('D4r', [[m, 'contempt', { ...snap, look: 'D4q' }], [m + .4, 'fury', hard]]); say('D3q', [[m, 'fury', { ...snap, look: null }]]); }
  out.push(...duels);
  // ---- Act IV: the rear rank
  { const t = ST.turner, c = ST.saddleCut, tc = times.cut ?? c + 16 * F;
    say('TURNER', [[t, 'resolve', { ...snap, look: P(-6, 1.6, 28) }], [t + .2, 'notice', { ...hard, look: RIDERS_AT }], [t + .4, 'alarm', hard], [t + .8, 'fear'], [c, 'fear', { ...snap, look: roles.saddleCut?.QR1 ?? RIDERS_AT }], [tc + F, 'surprise', { ...hard, look: null }], [tc + 3 * F, 'pain', hard], [(times.cutStill ?? tc + .6), 'asleep']]);
    say('RF2', [[t, 'fury', { ...snap, look: P(-6, 1.6, 28) }], [t + .6, 'alarm', { ...hard, look: RIDERS_AT }], [t + .87, 'shout', { ...hard, look: 'RF1' }], [c, 'resolve', { ...snap, look: roles.saddleCut?.QR1 ?? RIDERS_AT }], [tc + .12, 'alarm', { ...hard, look: 'TURNER' }], [tc + .47, 'fear']]);
    say('RF3', [[t, 'notice', { ...snap, look: P(-6, 1.6, 28) }], [t + .73, 'surprise', { ...hard, look: RIDERS_AT }], [t + 1.0, 'resolve'], [c, 'fear', { ...snap, look: null }]]);
    say('RF1', [[t, 'fury', { ...snap, look: P(-6, 1.6, 28) }], [t + 1.07, 'fear', { ...hard, look: RIDERS_AT }], [c, 'fury', { ...snap, look: RIDERS_AT }], [tc + .22, 'fear', { ...hard, look: null }]]);
    say('RF4', [[t, 'shout', { ...snap, look: P(-6, 1.6, 28) }]]);
    say(roles.saddleCut?.QR1, [[c, 'fury', { ...snap, look: 'TURNER' }], [c + .4, 'shout', hard], [tc + .4, 'fury', { look: null }]]); }
  { const b = ST.bowl, tb = times.bowl ?? b + 4 * F;
    say('BW', [[b, 'alarm', { ...snap, look: roles.bowl?.QR2 ?? null }], [tb + F, 'pain', { ...hard, look: null }], [(times.bowlStill ?? tb + .57), 'asleep']]);
    say('RF6', [[b, 'fear', { ...snap, look: null }], [ST.pullUp, 'fear', snap], [ST.pullUp + .77, 'alarm', hard]]);
    say('RF7', [[b, 'resolve', { ...snap, look: null }], [b + .2, 'alarm', hard], [ST.pullUp, 'fear', snap]]);
    say(roles.bowl?.QR2, [[b, 'fury', { ...snap, look: null }]]);
    say(roles.pullUp?.QR3, [[ST.pullUp, 'fury', { ...snap, look: null }], [ST.pullUp + .85, 'shout', hard]]);
    say(roles.pullUp?.QR4, [[ST.pullUp, 'fury', { ...snap, look: null }], [ST.pullUp + .8, 'shout', hard]]); }
  { const r = ST.lastOfRout;
    say('RF10', [[r, 'fear', { ...snap, look: null }], [r + .8, 'alarm', hard], [r + 1.35, 'fear', hard]]);
    say('RF11', [[r, 'alarm', { ...snap, look: null }], [r + .32, 'fear', hard], [r + 1.6, 'surprise', hard]]);
    say('RF13', [[r, 'fear', { ...snap, look: null }], [r + 1.8, 'alarm', hard]]);
    for (const n of roles.lastOfRout ?? []) say(n, [[r, 'fury', { ...snap, look: null }], [r + 1.2, 'shout', hard]]); }
  { const e = ST.haldorEnd;
    say('HALDOR', [[e, 'fury', { ...snap, look: P(40, 1.6, 70) }], [e + .67, 'resolve'], [e + 1.0, null, { look: P(45, 1.6, 12) }]   /* (the builder: the plan's (30, -20) is 100 degrees from its own lens: the back of his head on the last frame. He looks from the rout across the field to the east) */, [e + 1.6, 'calm']]);
    say('QF1', [[e, 'fury', { ...snap, look: null }], [e + .8, 'joy']]);
    say('QF2', [[e, 'groggy', { ...snap, look: null }], [e + 1.7, 'smile']]);
    say('QF3', [[e, 'notice', { ...snap, look: 'HALDOR' }], [e + 1.2, 'smile', { look: P(30, 1.6, 0) }]]);
    say('QF4', [[e, 'resolve', { ...snap, look: null }], [e + 1.35, 'joy']]); }
  return out.sort((p, q) => p.t - q.t);
}
