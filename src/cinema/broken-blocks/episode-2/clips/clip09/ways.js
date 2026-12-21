import * as T from 'three';
import * as G from '../../../../cineGesture.js';
import * as A from '../../../../cineActing.js';
import * as DR from '../../../../cineDrum.js';
import * as Camera from '../../../../cineCrowdShots.js';
import { frameFor, pushIn, shotKind } from '../../../../cineShots.js';
import { CAST, buildEntry } from '../../castIndex.js';
import * as EC from '../../cast.js';
import * as K from '../common.js';

// B-48 (2026-12-18, the user: "add the explanation of the 5 ways ... use some flash shots when describing the 5 ways"): Galen's five ways as Bors counts them (STORY II.1, ba-five2), each a flash of Galen doing it, in a pocket of
// its own as clip 17's door (flashes/door.js: a ground at y 200, far from the hall, its own light key, the figures hidden when it is not the shot):
//   way1  Galen hands grain to a commoner from a cart (ARM_ACTING G6 `give` and G7 `take`, as flashes/door.js: the farmer's basket), two more of the people waiting
//   way2  Galen at a table of ministers, the state's seal in his fist, stamped on the map (ARM_ACTING `putDown`, as clip 19's stamp, B-35: the seal a copy of I18-1's)
//   way3  a farmer clasps Galen's hand (G6 `give` by both, the hands meet at one point), the crowd behind nodding (head only)
//   way4  envoys of other realms each take a scroll of his laws (G6 `give` right and left, G7 `take`) and bow
//   way5  Galen at the camp gate with the war-drum sticks (DRUMMING S5, cineDrum.drummer on its own strike list: the picture's and the sound's) and way5b the ranks roar and raise their swords (BODY_ACTING S2's `cheer`: the
//         sword punched up, the cast's own sword; FACIAL_ACTING fury, the roar)
// Hand-made (clips/INVENTIONS.md I9-4..I9-8): the cart and its wheat, the sack, the table and the map, the scroll, the camp gate. Nobody walks: everyone stands on his mark (feet planted).
const PI = Math.PI, FPS = 30, WEST = PI / 2, EAST = -PI / 2, SOUTH = PI, NORTH = 0;
const V = (x, y, z) => new T.Vector3(x, y, z);
const CARRY = [.02, -.5, .5];
export const WAY_NAMES = ['way1', 'way2', 'way3', 'way4', 'way5', 'way5b'];
export const WAY_KEYS = WAY_NAMES.map((n, i) => 'e2Way' + (i + 1));
// ROUND 2 (2026-12-18, the lead: the bare sand plain had no place in it): each flash stands in a place the film already builds, in Goldport's own coordinates (clip 4's plaza, the avenue, the front gate that clip 9 shows at 16 s,
// the Gilded Throne Hall): [x, z, floor y]. The street ones by day (the gorge's light, a key each), the hall ones in the hall's night with the hall's own people hidden for the shot (clip09.js).
const SITE = [[-41, 11, 4], [5.2, 28.6, 6], [-64, 30, 4], [7.2, 28.4, 6], [-167.5, 32, 4], [-167.5, 32, 4]];
export const HALL_WAYS = new Set(['way2', 'way4']);
const flat = (c, w, h, d, x, y, z) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshStandardMaterial({ color: c, roughness: .92 })); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; return m; };
const HANDS_OFF = ['sword', 'weapon', 'bow', 'shield', 'mace', 'stick', 'staff', 'spear'];
const copy = async (id, make, name) => { const entry = { ...CAST.find(e => e.id === id), make }; const { figure } = await buildEntry(entry); figure.name = name; return figure; };

/** The drum's strikes: Galen's, from the way5 flash on; the sound plays the same list (clip09/sound.js). S: the clip's shot starts. */
export const drumStrikes = S => DR.humanize(DR.drumBeats([{ from: S.way5 - .3, to: S.way5b + 3.0, bpm: 96, power: [1, 1.35], accent: 4, accentBy: .15 }]), { seed: 31, spread: .008 });

/** The flashes' people, made once (the clip puts `list` in its cast before its director is made). */
export async function waysCast() {
  const apron = (c, d) => ({ bodyFront: g => { g.r(1 / 8, 2 / 12, 6 / 8, 9 / 12, c); g.r(1 / 8, 2 / 12, 6 / 8, 1 / 12, d); }, bodySide: g => g.r(0, 5 / 12, 1, 1 / 12, d), bodyBack: g => g.r(0, 5 / 12, 1, 1 / 12, d) });
  const stole = c => ({ bodyFront: g => g.r(3 / 8, 0, 2 / 8, 1, c), bodyBack: g => g.r(3 / 8, 0, 2 / 8, 1, c) });
  const villager = async (name, tall, over, cap, hair) => { const f = await EC.gameMob('villager', { name, tall, legLen: .45, over }); const [hw, hh, hd] = f.spec.head.size;
    const box = (w, h, d, c, x, y, z, n) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshStandardMaterial({ color: c, roughness: .9 })); m.position.set(x, y, z); m.name = n; m.castShadow = true; f.head.add(m); };
    if (cap) box(hw + .04, .1, hd + .04, cap, 0, hh / 2 + .03, 0, 'cap'); if (hair) box(hw + .02, hh * .72, .05, hair, 0, hh * .1, hd / 2 + .02, 'hood'); return f; };   // (clip 11's citizens, clip11.js:62)
  const co = CAST.find(e => e.id === 'courier0');
  const [galen, galenD, v0, v1, v2, v3, v4, m0, m1, e0, e1, ...sol] = await Promise.all([
    K.makeFigure('galen', { name: 'galenW' }), K.makeFigure('galen', { name: 'galenD' }),
    villager('wv0', .93, apron('#7a5a32', '#5a4020'), '#d8c070', '#4a3322'), villager('wv1', .95, apron('#ece8e0', '#d4cec4'), '#ece8e0', '#3a2a1c'), villager('wv2', .94, stole('#6b3f86'), '#6b3f86', null),
    villager('wv3', .93, apron('#3a3430', '#26211e'), '#2c2826', '#2c2826'), villager('wv4', .95, stole('#3f7a46'), '#3f7a46', '#3f7a46'),
    copy('qiNoble0', () => EC.qiNoble(0), 'wm0'), copy('qiNoble0', () => EC.qiNoble(2), 'wm1'),
    buildEntry({ ...co, make: () => EC.envoy(0, '#5a8a3a') }).then(r => { r.figure.name = 'we0'; return r.figure; }), buildEntry({ ...co, make: () => EC.envoy(1, '#6a4a9a') }).then(r => { r.figure.name = 'we1'; return r.figure; }),
    ...[0, 1, 2, 3, 4, 5].map(k => copy('qiSwordsman0', () => EC.qiSwordsman(k), `ws${k}`)),
  ]);
  const list = [galen, galenD, v0, v1, v2, v3, v4, m0, m1, e0, e1, ...sol];
  for (const f of list) { for (const k of HANDS_OFF) if (f.props?.[k] && !sol.includes(f)) f.props[k].visible = false; f.userData.hold = null; f.visible = false; }
  K.robeWalking?.(galen);
  return { galen, galenD, v: [v0, v1, v2, v3, v4], m: [m0, m1], e: [e0, e1], sol, list };
}

/**
 * ctx: { cast (waysCast's), scene, act(fig, w, t, q), place (x, y, z) -> world [x, y, z], S (the clip's shot starts), len (name -> seconds), REST, idle: (seed) -> t -> upper pose, PX: [x, z] where the pocket is }
 * -> { pose(name, t), off(), cams, faces: name -> names, beats, opening, subject: name -> figures, key: name -> light key, strikes, drumPlayer }
 */
export function waysScenes(ctx) {
  const { cast: c, scene, act, place, S, len, REST } = ctx, [px, pz] = ctx.PX ?? [-420, 120];
  const O = i => { const [x, , z] = place(SITE[i][0], 0, SITE[i][1]); return { x, z }; }, Ys = SITE.map(q => q[2]);
  WAY_KEYS.forEach((k, i) => { K.SCENE_LIGHT[k] = { focus: [O(i).x, Ys[i] + 1, O(i).z], fogNear: 140, fogFar: 520, horizon: 0xd8ecf8, shadow: 16 }; });
  const groups = WAY_NAMES.map((n, i) => { const g = new T.Group(); g.name = 'the way ' + n; g.position.set(O(i).x, Ys[i], O(i).z); scene.add(g); return g; });
  const W = (i, x, z, yaw) => ({ x: O(i).x + x, z: O(i).z + z, yaw, y: Ys[i] });
  const P3 = (i, x, y, z) => V(O(i).x + x, Ys[i] + y, O(i).z + z);
  const yawTo = (a, b) => Math.atan2(-(b.x - a.x), -(b.z - a.z));
  const headOf = f => { f.updateMatrixWorld(true); return f.head.getWorldPosition(V(0, 0, 0)); };
  const handOf = (f, side = 'R') => { f.updateMatrixWorld(true); return f['hand' + side].localToWorld(V(0, -.12, .05)); };
  const { galen, galenD, v, m, e, sol } = c;
  const pose0 = (f, w, t, q = {}) => act(f, w, t, { ...q, y: w.y });
  const place_ = (f, w, t, q) => act(f, { x: w.x, z: w.z, yaw: w.yaw, y: w.y }, t, q);
  const look = (f, w, at, t, q = {}) => place_(f, w, t, { ...REST, ...ctx.idle(f.name)(t), ...q, y: w.y });
  const shown = {};   // name -> list of figures in its shot
  const objs = {};    // name -> list of objects
  const SUBJ = {}, MIDT = {};
  const out = { faces: {}, beats: [], opening: {}, subject: SUBJ, key: Object.fromEntries(WAY_NAMES.map((n, i) => [n, WAY_KEYS[Math.min(i, 4)]])) };
  const poses = {};   // name -> t => void
  const easeBump = (t, t0, d) => (t < t0 || t > t0 + d ? 0 : Math.sin(PI * (t - t0) / d));

  // ============================================================ way1: the grain cart
  { const i = 0, Y0 = Ys[0], g = groups[i], t0 = S.way1;
    const cart = new T.Group(); cart.add(flat('#8a6a3c', 2.4, .5, 1.0, 0, .65, 0), flat('#5a4020', .08, .12, 1.0, -1.1, .4, 0), flat('#5a4020', .08, .12, 1.0, 1.1, .4, 0));
    for (const z of [-.62, .62]) for (const x of [-.8, .8]) { const wheel = flat('#4a3418', .12, .8, .8, x, .4, z * .95); cart.add(wheel); }
    for (const [x, z, rot] of [[-.6, -.1, .2], [0, .1, -.1], [.6, -.05, .3], [-.2, .15, 0], [.3, -.15, .15]]) { const b = flat('#d8b84a', .55, .22, .4, x, 1.0 + (x > 0 ? .02 : 0), z); b.rotation.y = rot; cart.add(b); const top = flat('#e8c85a', .45, .06, .3, x, 1.13, z); top.rotation.y = rot; cart.add(top); }
    cart.rotation.y = PI / 2; g.add(cart);
    const sack = new T.Group(); sack.add(flat('#c8a870', .22, .26, .16, 0, -.13, 0), flat('#a08450', .14, .06, .12, 0, .02, 0), flat('#6a4a2c', .16, .02, .14, 0, -.0, 0));   // the grain sack, tied (I9-4)
    scene.add(sack);
    const MEET = P3(i, 0, 1.35, 0);
    const MK = { galen: W(i, -.85, 0, EAST), v0: W(i, .85, 0, WEST), v1: W(i, 2.0, .15, WEST), v2: W(i, 3.1, -.1, WEST) };
    const pG = G.perform(galen), pV = G.perform(v[0]);
    G.hold(pG, 0, 'R', { arm: CARRY });
    const mG = pG.add(t0 - .15, G.give(galen, { side: 'R', to: MEET, from: { arm: CARRY }, wait: 9, lean: .06, look: () => headOf(v[0]), lookAmt: .5 }));
    const mT = pV.add(mG.taken - 16 / FPS, G.take(v[0], { side: 'R', at: MEET, off: [.12, 0, -.03], carry: CARRY, lean: .03, look: () => headOf(galen) }));
    shown.way1 = [galen, v[0], v[1], v[2]]; objs.way1 = [cart, sack]; SUBJ.way1 = [galen, v[0]]; MIDT.way1 = t0 + .7;
    poses.way1 = t => { cart.visible = true; const ow = t < mG.taken ? galen : v[0]; sack.position.copy(handOf(ow, 'R')); sack.quaternion.setFromAxisAngle(V(0, 1, 0), ow.rotation.y); sack.visible = true;
      pose0(galen, MK.galen, t, pG.pose(t, MK.galen, { ...REST, ...ctx.idle('galenW')(t), y: Y0 })); pose0(v[0], MK.v0, t, pV.pose(t, MK.v0, { ...REST, ...ctx.idle('wv0')(t), y: Y0 }));
      look(v[1], MK.v1, 0, t, { headPitch: -.04 }); look(v[2], MK.v2, 0, t); };
    out.faces.way1 = ['galenW', 'wv0', 'wv1', 'wv2'];
    out.opening.galenW = 'calm'; out.opening.wv0 = 'joy'; out.opening.wv1 = 'joy'; out.opening.wv2 = 'smile';
    out.beats.push({ who: 'galenW', t: t0 - .2, emotion: 'calm', amount: .55, look: () => headOf(v[0]) }, { who: 'wv0', t: t0 - .2, emotion: 'joy', amount: .6, look: () => headOf(galen) }, { who: 'wv1', t: t0 - .2, emotion: 'smile', amount: .6, look: () => headOf(galen) }, { who: 'wv2', t: t0 - .2, emotion: 'smile', amount: .5, look: () => headOf(galen) });
    out.grain = { taken: mG.taken };
  }
  // ============================================================ way2: the table of ministers, the seal
  { const i = 1, Y0 = Ys[1], g = groups[i], t0 = S.way2, TOP = 1.0;
    const table = new T.Group(); table.add(flat('#7a5a30', 2.2, .12, 1.1, 0, TOP - .06, 0)); for (const [x, z] of [[-.95, -.45], [.95, -.45], [-.95, .45], [.95, .45]]) table.add(flat('#5a4020', .12, TOP - .12, .12, x, (TOP - .12) / 2, z));
    table.add(flat('#e8dcb4', 1.4, .02, .85, 0, TOP + .01, .05));   // the map
    for (const [x, z, col] of [[-.45, .1, '#2a62c4'], [-.1, .25, '#1d8a88'], [.4, .05, '#a8502a'], [.2, -.1, '#e4b838']]) table.add(flat(col, .08, .08, .08, x, TOP + .06, z));   // the markers
    g.add(table);
    const seal = new T.Group(); seal.add(flat('#6a4428', .045, .15, .045, 0, 0, 0), flat('#f2c830', .085, .04, .085, 0, .09, 0), flat('#8a5a30', .07, .035, .05, 0, -.075, 0)); seal.scale.setScalar(2.4); scene.add(seal);   // (the state's seal, clip 19's at 1.8: seen from the lens)
    const imprint = flat('#d81e1e', .24, .008, .24, 0, TOP + .024, -.2); table.add(imprint);   // the stamp's mark on the map, from the down mark   // Qi's seal, clip 19's (I18-1)
    const STAMP = P3(i, 0, TOP + .04 + .1, -.2);
    const MK = { galen: W(i, 0, -1.0, SOUTH), m0: W(i, -1.55, .1, EAST - .8), m1: W(i, 1.55, .1, WEST + .8) };
    const pG = G.perform(galen); G.hold(pG, 0, 'R', { arm: CARRY });
    const mP = pG.add(t0 + .45, G.putDown(galen, { side: 'R', at: STAMP, from: { arm: CARRY }, lean: .16, rest: true }));
    const DOWN = mP.down;   // (absolute: the marks of a gesture added to a performance are film seconds)
    shown.way2 = [galen, m[0], m[1]]; objs.way2 = [table, seal]; SUBJ.way2 = [galen, m[0]]; MIDT.way2 = t0 + .6;
    poses.way2 = t => { table.visible = true; seal.visible = true;
      if (t < DOWN) { seal.position.copy(handOf(galen, 'R')); seal.quaternion.setFromAxisAngle(V(0, 1, 0), galen.rotation.y); } else { seal.position.set(STAMP.x, Y0 + TOP + .14, STAMP.z); seal.rotation.set(0, .1, 0); }
      imprint.visible = t >= DOWN;
      pose0(galen, MK.galen, t, pG.pose(t, MK.galen, { ...REST, ...ctx.idle('galenW')(t), y: Y0 }));
      look(m[0], MK.m0, 0, t, { headPitch: -.05 }); look(m[1], MK.m1, 0, t, { headPitch: -.05 }); };
    out.faces.way2 = ['galenW', 'wm0', 'wm1'];
    out.opening.wm0 = 'listening'; out.opening.wm1 = 'listening';
    out.beats.push({ who: 'galenW', t: t0 - .2, emotion: 'resolve', amount: .55, look: () => STAMP }, { who: 'wm0', t: t0 - .2, emotion: 'listening', amount: .5, look: () => STAMP }, { who: 'wm1', t: t0 - .2, emotion: 'listening', amount: .5, look: () => STAMP },
      { who: 'wm0', t: DOWN, emotion: 'joy', amount: .45, look: () => STAMP }, { who: 'wm1', t: DOWN, emotion: 'smile', amount: .5, look: () => STAMP });
    out.stamp = { down: DOWN };
  }
  // ============================================================ way3: the clasp, the crowd nodding
  { const i = 2, Y0 = Ys[2], t0 = S.way3, MEET = P3(i, 0, 1.4, 0);
    const MK = { galen: W(i, -.72, 0, EAST), farmer: W(i, .72, 0, WEST), c0: W(i, -1.7, -2.3, SOUTH - .15), c1: W(i, -.5, -2.7, SOUTH), c2: W(i, .8, -2.4, SOUTH + .1), c3: W(i, 1.9, -2.8, SOUTH + .2) };
    const pG = G.perform(galen), pF = G.perform(v[3]);
    G.hold(pG, 0, 'R', { arm: CARRY }); G.hold(pF, 0, 'R', { arm: CARRY });
    pG.add(t0 - .15, G.give(galen, { side: 'R', to: MEET, from: { arm: CARRY }, wait: 20, lean: 0, look: () => headOf(v[3]).add(V(0, .1, 0)), lookAmt: .2 }));
    pF.add(t0 - .1, G.give(v[3], { side: 'R', to: MEET, from: { arm: CARRY }, wait: 20, lean: 0, look: () => headOf(galen), lookAmt: .2 }));
    shown.way3 = [galen, v[3], v[0], v[1], v[2], v[4]]; objs.way3 = []; SUBJ.way3 = [galen, v[3]]; MIDT.way3 = t0 + .7;
    const nod = (t, k) => -.3 * (easeBump(t, t0 + .5 + k * .12, .5) + easeBump(t, t0 + 1.15 + k * .1, .45));
    poses.way3 = t => {
      pose0(galen, MK.galen, t, pG.pose(t, MK.galen, { ...REST, ...ctx.idle('galenW')(t), y: Y0 })); pose0(v[3], MK.farmer, t, pF.pose(t, MK.farmer, { ...REST, ...ctx.idle('wv3')(t), y: Y0 }));
      [[v[0], MK.c0, 0], [v[1], MK.c1, 1], [v[2], MK.c2, 2], [v[4], MK.c3, 3]].forEach(([f, w, k]) => look(f, w, 0, t, { headPitch: nod(t, k) })); };
    out.faces.way3 = ['galenW', 'wv3', 'wv0', 'wv1', 'wv2', 'wv4'];
    out.opening.wv3 = 'joy';
    out.beats.push({ who: 'galenW', t: t0 - .2, emotion: 'calm', amount: .5, look: () => headOf(v[3]) }, { who: 'wv3', t: t0 - .2, emotion: 'joy', amount: .8, look: () => headOf(galen) },
      ...[0, 1, 2, 4].map(k => ({ who: 'wv' + k, t: t0 - .2, emotion: 'joy', amount: .55, look: () => headOf(galen) })));
  }
  // ============================================================ way4: the envoys' scrolls
  { const i = 3, Y0 = Ys[3], t0 = S.way4, MR = P3(i, .5, 1.3, .55), ML = P3(i, -.5, 1.3, .55);
    const scrolls = [0, 1, 2, 3].map(() => { const s = new T.Group(); s.add(flat('#e8dcb4', .07, .07, .3, 0, 0, 0), flat('#a82a2a', .075, .075, .04, 0, 0, 0), flat('#c8b88c', .05, .05, .32, 0, 0, 0)); scene.add(s); return s; });   // the scroll of laws (I9-7)
    const MK = { galen: W(i, 0, -.2, SOUTH), e0: W(i, 1.1, 1.0, yawTo(V(O(i).x + 1.1, 0, O(i).z + 1.0), V(O(i).x + .3, 0, O(i).z))), e1: W(i, -1.1, 1.0, yawTo(V(O(i).x - 1.1, 0, O(i).z + 1.0), V(O(i).x - .3, 0, O(i).z))) };
    const pG = G.perform(galen), pE0 = G.perform(e[0]), pE1 = G.perform(e[1]);
    G.hold(pG, 0, 'R', { arm: CARRY }); G.hold(pG, 0, 'L', { arm: CARRY });
    const gR = pG.add(t0 - .1, G.give(galen, { side: 'R', to: MR, from: { arm: CARRY }, wait: 8, lean: .05, look: () => headOf(e[0]), lookAmt: .4 }));
    const gL = pG.add(t0 + .5, G.give(galen, { side: 'L', to: ML, from: { arm: CARRY }, wait: 8, lean: .05, look: () => headOf(e[1]), lookAmt: .4 }));
    const tR = pE0.add(gR.taken - 16 / FPS, G.take(e[0], { side: 'R', at: MR, off: [.12, 0, -.03], carry: CARRY, lean: .03, look: () => headOf(galen) }));
    const tL = pE1.add(gL.taken - 16 / FPS, G.take(e[1], { side: 'L', at: ML, off: [-.12, 0, -.03], carry: CARRY, lean: .03, look: () => headOf(galen) }));
    const bow0 = tR.carried + .05, bow1 = tL.carried + .05, BOW = { lean: .5, spine: .2, headPitch: -.2 };
    const bowK = (t, b) => easeBump(t, b, .9) ** .6;
    shown.way4 = [galen, e[0], e[1]]; objs.way4 = scrolls; SUBJ.way4 = [galen, e[0]]; MIDT.way4 = t0 + 1.1;
    const hasR = t => t < gR.taken ? galen : e[0], hasL = t => t < gL.taken ? galen : e[1];
    poses.way4 = t => { scrolls.forEach(s => { s.visible = false; });
      { const o = hasR(t), s = scrolls[0]; s.visible = true; s.position.copy(handOf(o, 'R')); s.quaternion.setFromAxisAngle(V(0, 1, 0), o.rotation.y); }
      { const o = hasL(t), s = scrolls[1]; s.visible = true; s.position.copy(handOf(o, 'L')); s.quaternion.setFromAxisAngle(V(0, 1, 0), o.rotation.y); }
      pose0(galen, MK.galen, t, pG.pose(t, MK.galen, { ...REST, ...ctx.idle('galenW')(t), y: Y0 }));
      const bw = (f, w, p, b) => { const k = bowK(t, b), base = { ...REST, ...ctx.idle(f.name)(t) }; pose0(f, w, t, p.pose(t, w, { ...base, lean: base.lean + BOW.lean * k, spine: (base.spine ?? 0) + BOW.spine * k, headPitch: (base.headPitch ?? 0) + BOW.headPitch * k, y: Y0 })); };
      bw(e[0], MK.e0, pE0, bow0); bw(e[1], MK.e1, pE1, bow1);
    };
    out.faces.way4 = ['galenW', 'we0', 'we1'];
    out.opening.we0 = 'surprise'; out.opening.we1 = 'surprise';
    out.beats.push({ who: 'galenW', t: t0 - .2, emotion: 'calm', amount: .5, look: () => headOf(e[0]) }, { who: 'we0', t: t0 - .2, emotion: 'surprise', amount: .45, look: () => headOf(galen) }, { who: 'we1', t: t0 - .2, emotion: 'surprise', amount: .45, look: () => headOf(galen) },
      { who: 'we0', t: bow0, emotion: 'joy', amount: .6, look: () => headOf(galen) }, { who: 'we1', t: bow1, emotion: 'joy', amount: .6, look: () => headOf(galen) });
  }
  // ============================================================ way5 / way5b: the camp gate, the war drum, the ranks
  const strikes = drumStrikes(S);
  { const i = 4, Y0 = Ys[4], t0 = S.way5, tR = S.way5b, g = groups[i];
    const gate = new T.Group();   // (the film's own front gate stands here: Goldport's west gate, sets.js; no gate is made)
    const [dx, , dz] = [O(i).x, 0, O(i).z];
    const drum = DR.makeDrum({ name: 'gate drum', radius: .55, height: .6, head: .86 * ((galenD.height ?? 2.125) * (galenD.baseScale ?? 1) / 2.125), seed: 5, shell: '#8a2c20' });
    drum.position.set(dx - .9, Y0, dz); drum.rotation.y = WEST; scene.add(drum); drum.updateMatrixWorld(true);
    const dr = DR.drummer(galenD, { drum, strikes, seed: 17, lift: 1.1 });
    const SP = sol.map(f => A.posesFor(f));
    const RANK = [[2.6, -1.7], [2.6, 0], [2.6, 1.7], [4.0, -.85], [4.0, .85], [4.0, 2.4]];
    const solW = RANK.map(([x, z]) => W(i, x, z, WEST)), lift = [0, .1, .05, .16, .08, .13];
    shown.way5 = [galenD, ...sol]; shown.way5b = [galenD, ...sol]; objs.way5 = [gate, drum]; objs.way5b = objs.way5; SUBJ.way5 = [galenD]; SUBJ.way5b = sol.slice(0, 3); MIDT.way5 = t0 + 1; MIDT.way5b = tR + 1.2;
    const UP = k => Math.min(1, Math.max(0, k));
    poses.way5 = poses.way5b = t => { gate.visible = true; drum.visible = true;
      dr.play(t, (fig, r, tt, q) => act(fig, { phase: 0, stride: 0, ...r }, tt, q));
      sol.forEach((f, k) => { const u = UP((t - (tR + lift[k])) / .2), sm = u * u * (3 - 2 * u), base = { ...REST, ...ctx.idle(f.name)(t) };
        const p = u > 0 ? A.blendPose(base, SP[k].cheer, sm, f) : base;
        const wob = u >= 1 ? { lean: (p.lean ?? 0) + .03 * Math.sin((t - tR) * 9 + k) } : {};
        act(f, { x: solW[k].x, z: solW[k].z, yaw: solW[k].yaw, y: Y0 }, t, { ...p, ...wob, y: Y0 }); });
      for (const f of sol) if (f.props?.sword) f.props.sword.visible = true; };
    out.faces.way5 = ['galenD', ...sol.map(f => f.name)]; out.faces.way5b = out.faces.way5;
    out.opening.galenD = 'resolve'; sol.forEach(f => { out.opening[f.name] = 'resolve'; });
    out.beats.push({ who: 'galenD', t: t0 - .2, emotion: 'resolve', amount: .6, look: () => headOf(sol[1]) }, ...sol.map((f, k) => ({ who: f.name, t: t0 - .2, emotion: 'resolve', amount: .5, look: () => headOf(galenD) })),
      ...sol.map((f, k) => ({ who: f.name, t: tR + lift[k] - .05, emotion: 'fury', amount: 1, look: () => headOf(galenD) })));
    out.strikes = strikes;
  }
  // ============================================================ the lenses: frameFor on the figures as they stand mid-shot, pushed in (CAMERA S12's flash: each pushed)
  const TWO = o => ({ ...shotKind('twoShot'), tilt: 0, ...o });
  const lens = (name, subj, o, rate = .2) => { let cam = null; return (t, k) => { if (!cam) { poses[name](MIDT[name]); const q = frameFor(typeof subj === 'function' ? subj() : subj, TWO(o)); cam = pushIn(() => ({ pos: q.pos.clone(), look: q.look.clone(), fov: q.fov, roll: q.roll ?? 0 }), { from: S[name], rate }); poses[name](t); } return cam(t, k); }; };
  // (the first frames of 2026-12-18: frameFor put the lens behind the crowd and too close; the pair of a hand-over, the clasp and the gate are placed lenses, pushed in as the montage's are, as clip 2's beacon)
  const fixed = (name, i, pos, look, fov, rate = .12) => { const q = { pos: P3(i, ...pos), look: P3(i, ...look), fov, roll: 0 }; const c0 = pushIn(() => ({ pos: q.pos.clone(), look: q.look.clone(), fov: q.fov, roll: 0 }), { from: S[name], rate }); return (t, k) => c0(t, k); };
  const cams = {
    way1: fixed('way1', 0, [.4, 1.55, 4.9], [.2, 1.2, -.2], 38),
    way2: fixed('way2', 1, [.2, 1.95, 3.9], [0, 1.25, -.3], 44, .05),
    way3: fixed('way3', 2, [0, 1.7, 5.2], [0, 1.4, -.8], 40),
    way4: lens('way4', [galen], { size: .66, side: 'front', height: 'chest', fov: 40, also: [e[0], e[1]] }, .1),
    way5: fixed('way5', 4, [-6.2, 1.55, 3.4], [-.2, 1.5, .1], 38),
    way5b: fixed('way5b', 4, [-5.6, 1.7, -1.5], [2.8, 1.75, .6], 52, .05),
  };
  const sharp = { way1: [galen, v[0]], way2: [galen, m[0], m[1]], way3: [galen, v[3]], way4: [galen, e[0], e[1]], way5: [galenD], way5b: sol.slice(0, 4) };
  for (const n of WAY_NAMES) { const base = cams[n]; cams[n] = (t, k) => Camera.fewSharp(base(t, k), sharp[n].map(headOf), { behind: 4 }); }
  const all = [...c.list, ...objs.way1, ...objs.way2, ...objs.way3, ...objs.way4, ...objs.way5];
  const hideAll = () => { for (const o of [...c.list, ...objs.way1, ...objs.way2, ...objs.way4, ...objs.way5]) o.visible = false; };
  out.hall = HALL_WAYS; out.cams = cams; out.sharp = sharp; out.shown = shown;
  out.pose = (name, t) => { hideAll(); for (const f of shown[name]) f.visible = true; poses[name](t); };
  out.off = () => hideAll();
  out.list = c.list;
  out.MIDT = MIDT; out.headOf = headOf; out.all = all;
  hideAll();
  return out;
}
