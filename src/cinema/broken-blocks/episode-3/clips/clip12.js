import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { route } from '../../../cineGait.js';
import * as Camera from '../../../cineCrowdShots.js';
import { pushIn, truck } from '../../../cineShots.js';
import { faceScript } from '../../../cineFaceAct.js';
import { createLookRig } from '../../../cineLook.js';
import { createMinecraftSword } from '../../../minecraftWeapons.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import { CAST, buildEntry } from '../castIndex.js';
import * as E3 from '../cast.js';
import * as E2 from '../../episode-2/cast.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { makeSets } from './clip12/sets.js';
import { E, END, FPS, FRAMES, LINES, S, SHOTS } from './clip12/timeline.js';
import { MIX, makeSound } from './clip12/sound.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 12 (row 11 of PLAN.md, II.3b: the rebuild montage), the speed process, 2026-12-15. Clip 11's Stonehill (clip11/sets.js, imported unchanged) with the four houses raised block by block (clip12/sets.js, I-5): ARM G6-G7 (a mason takes a block from the pile and sets it down, G.pickUp/G.putDown), ARM G11 (G.toss up to the wall, G.catchIt in two hands),
// the oak beam (the ram, I-8) laid along the first roof's ridge, the families' bundles carried as cast.html shows a carry (a fist at the hip: G.hold of the carry key), Galen gives the elder the game's trial key (ARM G7, G.give and G.take) under `ep3-rebuild`, a 9-frame FLASH of Westmarch's burning roofs under "Conquer a neighbor" (clip 9's roofsAt, lens and light),
// the cheer under `ep3-cheer` (G.cheer, no two together), the new village from above (CAMERA S3 `crowd`: a crane high over the roofs), golden hour (LOOK L1) from the cheer on. A draft: lenses and timings are the first.
const sets = await makeSets();
const { stage, scene, at, houses, TOPY } = sets;
const { PI, sin, cos, min, max, hypot, atan2 } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, y, z) => V(...at(x, y, z));
const [OX, , OZ] = at(0, 0, 0);
const WEST = PI / 2, EAST = -PI / 2, NORTH = 0, SOUTH = PI;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x));
const W = (x, z) => ({ x: x + OX, z: z + OZ });
const gAt = (wx, wz) => stage.groundAt(wx, wz);
const GYT = gAt(OX + 6.5, OZ - 6.5), G_ = GYT, Y0 = TOPY + 1;

// ================================================================== the cast
const mk = (id, name) => K.makeFigure(id, { name });
const copy = async (id, make, name) => { const entry = { ...CAST.find(e => e.id === id), make }; const { figure } = await buildEntry(entry); figure.name = name; return figure; };
const all = ps => Promise.all(ps);
const [haldor, galen, bors, elder] = await all([mk('haldor', 'haldor'), mk('galen', 'galen'), mk('bors', 'bors'), mk('westmarchElder', 'elder')]);
const [vill, kids, masons] = await all([all([0, 1, 2, 3].map(i => copy('westmarchVillager0', () => E3.westmarchVillager(i), 'v' + i))), all([0, 1].map(i => copy('westmarchChild0', () => E3.westmarchChild(i), 'k' + i))), all([0, 1, 2, 3].map(i => copy('qiMason0', () => E3.qiMason(i), 'm' + i)))]);
const soldiers = await all([0, 1, 2, 3].map(i => copy('qiSwordsman0', () => E2.qiSwordsman(i), 'q' + i)));      // (B-38: Qi's men at the celebration)
for (const f of [haldor, galen, bors, ...masons, ...soldiers]) for (const k of ['sword', 'weapon', 'bow', 'shield', 'axe', 'spear', 'arrow', 'quiver', 'stick']) if (f.props?.[k]) f.props[k].visible = false;
const KEY = await createMinecraftSword(galen.handL, 'trial_key', { length: .2, depth: .03, metalness: .2, roughness: .6, hand: 'L' }); KEY.visible = false;       // the game's trial key, in Galen's left fist (then the elder's right)
const cast = [haldor, galen, bors, elder, ...vill, ...kids, ...masons, ...soldiers];
const byName = Object.fromEntries(cast.map(f => [f.name, f]));
const story = { id: 'broken-blocks-3-clip12', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The First Hegemon · The Rebuilding of Westmarch', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.cheer + 2.0, duration: END, fps: FPS, lines: LINES, labels: [] };
const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
const REST = A.addPose(A.POSES.restStand, { lean: .02, spine: .02, headPitch: .02 });
const lvl = p => ({ ...p, headRoll: 0, tilt: 0, headYaw: 0 });
const live = (seed, base = REST, energy = .03) => { const i = A.idle(seed, { base: lvl(base), energy, kinds: ['adjust', 'glance'] }); return t => i(t); };
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };
const shotAt = t => SHOTS.findLast(s => t >= s.at - 1e-6) ?? SHOTS[0];
const idle = Object.fromEntries(cast.map((f, i) => [f.name, live(90 + i)]));
const CARRY = [.02, -.5, .5];

// ================================================================== where each stands, by shot (local Stonehill: x east, z south; the houses on the plots at x -14..3; the families' belongings at x 6..9, z -9..-8)
const SP = (x, z, yaw, dy = 0) => ({ x, z, yaw, dy });
const SPOTS = {
  base: { elder: SP(4.25, -6.0, EAST), galen: SP(5.7, -6.0, WEST), haldor: SP(7.6, -2.6, WEST), bors: SP(8.8, -1.6, WEST), v0: SP(5.6, -3.4, WEST), v1: SP(8.8, -5.4, WEST), v2: SP(6.8, 1.4, WEST), v3: SP(9.8, -2.4, WEST), k0: SP(6.2, -2.8, WEST), k1: SP(7.6, -3.6, WEST),
    m0: SP(-2.1, -5.42, EAST), m3: SP(1.1, -5.42, WEST) },      // (walls, set: house 1's two masons in the strip south of its wall, one at each end of the course they are setting)
  toss: { m1: SP(-1.6, 9.72, -1.1), m2: SP(-.8, 8.5, WEST, 2) },      // (house 3's south wall: m2 on the first two courses' top, its third course open round him)
  roofs: { m0: SP(-1.75, -6.75, WEST, 3), m1: SP(.25, -6.75, WEST, 3), m2: SP(1.5, -7.75, NORTH, 3) },      // (house 1's wall top, the eaves)
  cheer: { v0: SP(4.5, -2.7, SOUTH), v1: SP(5.6, -3.4, SOUTH), v2: SP(6.8, -2.5, SOUTH), k1: SP(6.2, -1.3, SOUTH), haldor: SP(5.9, -4.6, SOUTH), bors: SP(7.9, -3.8, SOUTH), m3: SP(3.9, -4.0, SOUTH) },
  // B-38: the celebration, quick shots: Haldor among them, the children hop with a soldier, Bors claps a mason on the shoulder, all of them from above
  hail: { haldor: SP(5.8, -3.4, SOUTH), v0: SP(4.84, -2.98, SOUTH + .15), v2: SP(7.0, -2.9, SOUTH - .6), q0: SP(4.7, -4.6, SOUTH + .2), q1: SP(6.8, -4.5, SOUTH - .3) },
  dance: { k0: SP(5.7, -1.5, EAST + .25), k1: SP(5.6, -.3, EAST - .2), q2: SP(4.5, -1.0, EAST), v3: SP(4.3, -2.3, EAST - .2), m1: SP(4.2, .5, EAST + .2) },
  slap: { bors: SP(5.2, -3.6, SOUTH + .25), m3: SP(6.32, -3.5, SOUTH - .3), v1: SP(4.2, -4.8, SOUTH + .2), q3: SP(7.0, -4.9, SOUTH - .2) },
  above: { haldor: SP(5.8, -2.6, EAST), elder: SP(5.2, -4.2, SOUTH + .4), galen: SP(6.6, -4.3, SOUTH - .4), bors: SP(4.2, -3.0, EAST), v0: SP(7.5, -3.4, WEST), v2: SP(7.7, -2.0, WEST), k0: SP(6.9, -1.0, WEST - .5), k1: SP(5.6, -.7, NORTH), q0: SP(4.4, -1.4, EAST + .3), q1: SP(4.5, .2, EAST + .6), v3: SP(6.4, .5, NORTH), m1: SP(7.9, .2, WEST - .4), m3: SP(3.2, -4.4, EAST), v1: SP(3.0, -2.0, EAST), q2: SP(3.0, -.4, EAST), q3: SP(9.0, -1.0, WEST) },
};
const spotOf = (nm, name) => SPOTS[nm]?.[name] ?? SPOTS.base[name];
const stills = new Map();

const stillAt = (nm, name) => { const key = nm + '/' + name; if (!stills.has(key)) { const s = spotOf(nm, name), w = W(s.x, s.z);
    const keys = [[0, w.x, w.z, { yaw: s.yaw }], [END + 30, w.x, w.z, { yaw: s.yaw }]];
    stills.set(key, { s, rt: route(keys, { leg: byName[name], turnTime: .9 }) }); } return stills.get(key); };
const mixP = (a, b, k, fig) => (k <= 0 ? a : k >= 1 ? b : A.blendPose(a, b, k, fig));
const sm = (a, b, t) => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };

// ---- stand or walk a figure along its route (dy: standing on the wall); through its performer for the arms
function figAt(fig, rt, Pf, base, t, dy = 0, duck = 0) {      // (duck 0..1: bent forward under a lintel, walking; B-37)
  const g = rt(t), gy = GYT + dy, moving = (g.stride ?? 0) > .01; fig.visible = true;
  if (moving) { const q0 = A.runStyle(g, {}), q = duck ? { ...q0, lean: (q0.lean ?? 0) + .4 * duck, spine: (q0.spine ?? 0) + .4 * duck, headPitch: (q0.headPitch ?? 0) + .1 * duck } : q0, q2 = Pf ? Pf.pose(t, { x: g.x, z: g.z, yaw: g.yaw, y: gy }, { ...q, y: gy }) : q; act(fig, { x: g.x, z: g.z, yaw: g.yaw, phase: g.phase ?? 0, stride: g.stride ?? 0, run: g.run, y: gy }, t, { ...q2, y: gy }); }
  else { const r = A.resolve(fig, { x: g.x, z: g.z, yaw: g.yaw, y: gy }, base), q = Pf ? Pf.pose(t, r, r.q) : r.q; act(fig, { x: r.x, z: r.z, yaw: r.yaw, y: gy }, t, { ...q, y: gy }); }
}
const PF = Object.fromEntries(cast.map(f => [f.name, G.perform(f)]));

// ================================================================== the arms (cineGesture: each performer's own track)
// B-17 (the user, 2026-12-20: "don't make these blocks just show up in the air. Show some Qi people doing the building job"): no block rises, and none is laid on a roof, but in a mason's hand. Inside a shot the houses stand as the cut left them (HOUSE below) and only
// the LIVE blocks are added, each when a mason's hand lets go of it (ARM G6-G7: G.pickUp from a pile of blocks that is a pile in the picture, then G.putDown; G11 toss and catch for house 3's block); between shots, hours go by, as the montage says.
const TEMPO = .9, mats = sets.mats, BLKG = new T.BoxGeometry(.34, .34, .34);
const BL = (h, i, k, y) => { const b = houses[h].blockAt(i, k, y); if (!b) throw new Error('no block ' + [h, i, k, y]); b.house = h; return b; };
const LIVE = new Map(), NEAR = new Map(), piles = [], workers = {};
const worker = name => (workers[name] ??= { name, fig: byName[name], events: [], mesh: (() => { const m = new T.Mesh(BLKG, mats.stone); m.visible = false; m.castShadow = true; scene.add(m); return m; })() });
const mkPile = (x, z, y0, mat, n, [from, to]) => { const meshes = []; for (let i = 0; i < n; i++) { const m = new T.Mesh(BLKG, mat); m.position.copy(P(x, y0 + .17 + .34 * i, z)); m.rotation.y = .35 * i; m.castShadow = true; scene.add(m); meshes.push(m); } const pl = { x, z, y0, meshes, left: n, takes: [], from, to }; piles.push(pl); return pl; };
const takeFrom = pl => { const at = P(pl.x, pl.y0 + .34 * pl.left + .05, pl.z), idx = --pl.left; return { at, idx }; };
/** where the carried block is from the fist: hanging from it (a fist in the middle of the block showed through its faces), or for a high course on over it and beyond */
const heldOff = (ev, t) => { const k = ev.high ? sm(ev.down - .4, ev.down - .08, t) : 0; return [0, -.22 + .34 * k, -.2 * k]; };
/** the mason w takes a block from pile pl (hand over its top) at tp and sets it in the cell `block` (the hand lands a hand's height over the cell's floor) */
function lay(w, tp, pl, block, { side = 'R', lean = .14, tempo = TEMPO, near = null } = {}) {      // (near: [x, z] off the cell's middle where the hand sets the block: a man beside a wall sets it on the near edge, and it slides home as it grows; B-37)
  const { at, idx } = takeFrom(pl), pf = PF[w.name], high = !!near && block.y > Y0 + 1;      // (high: a course over his head, the block pushed up from its near side)
  const pk = pf.add(tp, G.pickUp(w.fig, { side, at, lean, carry: CARRY, reach: 12, wait: 3, tempo }));
  const pt = pf.add(pk.carried + .03, G.putDown(w.fig, { side, at: V(...block.p).add(V(near?.[0] ?? 0, high ? -.45 : -.11, (near?.[1] ?? 0) + (high ? .2 : 0))), from: { arm: CARRY }, lean, tempo }));
  if (near) NEAR.set(block, near);
  pl.takes.push({ idx, t: pk.grab }); LIVE.set(block, pt.down); w.events.push({ grab: pk.grab, down: pt.down, side, high, mat: block.m }); return pt;
}
// walls and set: house 1's south wall, laid from the strip: m0 at the west end (pile A on his right), m3 at the east end (pile B), the first course, the second, the third
const pilA = mkPile(-1.5, -5.32, Y0, mats.stone, 3, [0, S.roofs]), pilB = mkPile(.5, -5.32, Y0, mats.stone, 3, [0, S.roofs]);
const L0 = [[.3, 0], [2.9, 1], [6.4, 2]], L3 = [[1.2, 0], [3.8, 1], [7.1, 2]];
for (const [tp, y] of L0) lay(worker('m0'), tp, pilA, BL(1, 1, 4, y), { side: 'L', lean: .1, near: [-.12, .33] });      // (B-37, the user: "their face are in the stone": the strip is 1 m wide, so they stand along the wall, face to face, the wall at m0's left hand and m3's right)
for (const [tp, y] of L3) lay(worker('m3'), tp, pilB, BL(1, 3, 4, y), { lean: .1, near: [.12, .33] });
// ARM G11, toss: m1 takes a block from his pile and tosses it up to m2, who stands on house 3's south wall (two courses high) with the third course open round him, and sets it beside him
const m1s = SPOTS.toss.m1, m2s = SPOTS.toss.m2;
const pilT = mkPile(-.85, 9.7, Y0, mats.stone, 3, [S.toss, S.roofs]);
const FROM_T = P(m1s.x + .05, Y0 + 1.5, m1s.z - .32), CATCH = P(m2s.x - .32, Y0 + 2 + 1.2, m2s.z), FLY = .74;
const pkT = (() => { const { at, idx } = takeFrom(pilT), pk = PF.m1.add(S.toss + .1, G.pickUp(masons[1], { side: 'R', at, lean: .04, carry: CARRY, reach: 12, wait: 3 })); pilT.takes.push({ idx, t: pk.grab }); return pk; })();
const TOSS_AT = pkT.carried + .1;
const tossM = PF.m1.add(TOSS_AT, G.toss(masons[1], { side: 'R', at: CATCH, from: { arm: CARRY } }));
const fly = G.flight(FROM_T, CATCH, { time: FLY }), tCaught = tossM.release + FLY;
const catchM = PF.m2.add(tCaught - 9 / FPS, G.catchIt(masons[2], { at: CATCH, from: () => fly.at(FLY * .5), arrive: 9, keep: 6, rest: false }));
const LIVE3 = BL(3, 1, 4, 2), putM = PF.m2.add(catchM.end, G.putDown(masons[2], { side: 'R', at: V(...LIVE3.p).add(V(0, -.3, 0)), from: { arm: [-.05, -.36, .58] }, lean: .16 }));
LIVE.set(LIVE3, putM.down);
// roofs: three masons on house 1's wall top lay the eaves boards beside them, each from the pile of boards on the roof next to him
const prA = mkPile(-1.5, -7.3, Y0 + 4, mats.oak, 2, [S.roofs, S.bundles]), prB = mkPile(.3, -7.35, Y0 + 4, mats.oak, 2, [S.roofs, S.bundles]), prC = mkPile(.78, -7.9, Y0 + 4, mats.oak, 2, [S.roofs, S.bundles]);
lay(worker('m0'), S.roofs + .5, prA, BL(1, 0, 4, 3), { lean: .3 });
lay(worker('m1'), S.roofs + 1.7, prB, BL(1, 2, 4, 3), { lean: .3 });
lay(worker('m2'), S.roofs + 2.8, prC, BL(1, 4, 2, 3), { side: 'L', lean: .3 });
const DOWNS = [...LIVE.values()].sort((x, y) => x - y);
// the blocks left out of each house's share (the live ones) and, shot by shot, the cell a mason stands in
const HOLD = houses.map(() => new Set()); for (const b of LIVE.keys()) HOLD[b.house].add(b);
const HOLES = { toss: [BL(3, 2, 4, 2)], roofs: [BL(1, 1, 4, 3), BL(1, 3, 4, 3), BL(1, 4, 3, 3)] };
// ARM G7: Galen gives the elder the key; the elder takes it
const KEYAT = P(4.98, Y0 + .0 + 1.32, -5.82);
const giveM = PF.galen.add(E.KEY, G.give(galen, { side: 'L', to: KEYAT, wait: 20, lean: .03, turn: .1, look: () => headOf(elder), lookAmt: .8, from: { arm: CARRY } }));
PF.elder.add(giveM.taken - 16 / FPS, G.take(elder, { side: 'R', at: KEYAT, off: [0, 0, .12], wait: 5, lean: .04, look: () => headOf(galen), carry: CARRY }));
// the bundles: a fist at the hip (cast.html's carry), held from the start of the walk
const SACKM = new T.MeshLambertMaterial({ color: 0x9a7b4a }), TIEM = new T.MeshLambertMaterial({ color: 0x5a3a1e });
const sacks = {};
for (const n of ['v0', 'v1', 'k0']) { const g = new T.Group(), s = new T.Mesh(new T.BoxGeometry(.26, .22, .2), SACKM), tie = new T.Mesh(new T.BoxGeometry(.1, .05, .1), TIEM); tie.position.y = .12; s.castShadow = true; g.add(s, tie); g.position.set(0, -.2, .02); g.visible = false; byName[n].handR.add(g); sacks[n] = g; G.hold(PF[n], S.bundles - .3, 'R', { arm: CARRY }); }
// the cheer, ARM G21 and BODY S3: no two together
const cheerAt = { v0: E.CHEER + .1, v2: E.CHEER + .42, haldor: E.CHEER + .75, v1: E.CHEER + 1.1, k1: E.CHEER + .25, bors: E.CHEER + 1.5 };
const cheerPumps = { v0: 2, v2: 1, haldor: 3, v1: 2, k1: 2, bors: 1 };
for (const [n, t0] of Object.entries(cheerAt)) PF[n].add(t0, G.cheer(byName[n], { side: n === 'k1' || n === 'v2' ? 'L' : 'R', pumps: cheerPumps[n], hold: 10 }));

// B-38: the celebration (the user: "just show some quick shots of how people are happy and celebrating with Haldor and Qi's army"): ARM G21 for each at his own moment, the fists already going up at the cut; ARM handOn and pressed for the two clapped shoulders; the children hop
const cheers = (at, list) => { for (const [n, dt, side = 'R', pumps = 2] of list) PF[n].add(at + dt, G.cheer(byName[n], { side, pumps, hold: 8 })); };
cheers(S.hail, [['q0', -.35], ['v2', -.2, 'L'], ['q1', -.05]]);
cheers(S.dance, [['k0', -.4, 'L'], ['k1', -.2], ['q2', -.3], ['v3', .05, 'L'], ['m1', -.1]]);
cheers(S.slap, [['v1', -.3], ['q3', -.15, 'L']]);
const HAIL = { haldor: G.perform(haldor, { caps: false }) };      // (his arm in `hail` is its own track: the hand is on the shoulder at the cut, and the shot before does not see it start)
const clap = (who, side, of, spotSide, t0, tempo = 1, own = PF, hold = 24) => { const h = G.handOn(byName[who], { side, of: byName[of], spotSide, hold, pats: 2, tempo }); const m = own[who].add(t0, h); PF[of].add(t0, G.pressed(byName[of], { side: spotSide, at: [h.marks.on, h.marks.pat1, h.marks.pat2] })); return m; };
clap('haldor', 'R', 'v0', 'L', S.hail - .95, .8, HAIL, 62); clap('bors', 'L', 'm3', 'R', S.slap - .5);
cheers(S.above, [['haldor', .3], ['q0', -.3], ['v0', -.1, 'L'], ['q1', .1], ['v2', .25], ['k1', .15], ['k0', .2, 'L'], ['q2', .3], ['v3', .5], ['m1', .4, 'L'], ['bors', .55], ['v1', .6], ['m3', .7], ['q3', .45]]);
const HOP = { k0: [.24, .52, 0], k1: [.28, .56, .21] };      // [height m, seconds a hop, phase]
const hopAt = (name, t) => { const h = HOP[name]; if (!h || t < S.dance - .1) return 0; const u = ((t - S.dance + h[2]) / h[1] % 1 + 1) % 1; return u > .72 ? 0 : h[0] * 4 * (u / .72) * (1 - u / .72); };

// ================================================================== the walkers (the bundles go in at the door: the gap in the course, then the door in the house's east wall)
// (plot 1's doorway is the cell z -9, its middle -8.5: the bundles go in along z -8.5)
const walk = (pts, fig) => route(pts.map(([t, x, z, yaw]) => { const w = W(x, z); return [t, w.x, w.z, { yaw }]; }), { leg: fig, turnTime: .9 });
const SPD = 1.35, tb = S.bundles;
const via = (t0, sx, sz, x1, fig) => { const d0 = hypot(4.7 - sx, -8.5 - sz), yaw0 = atan2(-(4.7 - sx), -(-8.5 - sz)), t1 = t0 + d0 / SPD; return walk([[0, sx, sz, yaw0], [t0, sx, sz, yaw0], [t1, 4.7, -8.5, WEST], [t1 + (4.7 - x1) / SPD, x1, -8.5, WEST], [END + 30, x1, -8.5, WEST]], fig); };      // from beside the families (clear of the hay at x 6..9, z -9..-8) to the doorway, then in
const WALKS = { v0: via(tb + .2, 5.0, -6.6, -1.1, vill[0]), v1: via(tb + 1.5, 5.9, -5.9, -1.9, vill[1]), k0: via(tb + 2.8, 6.2, -5.0, -.4, kids[0]) };

// ================================================================== bodies
const VIS = {
  walls: ['m0', 'm3', 'v1', 'v2', 'k1', 'v3', 'haldor', 'bors'], set: ['m0', 'm3'], toss: ['m1', 'm2'], roofs: ['m0', 'm1', 'm2'], bundles: ['v0', 'v1', 'k0'], keyA: ['elder', 'galen'], flash: [], keyB: ['elder', 'galen'], key2: ['elder', 'galen'], keyC: ['elder', 'galen'],
  cheer: ['v0', 'v1', 'v2', 'k1', 'haldor', 'bors', 'm3'],
  hail: ['v0', 'haldor', 'v2', 'q0', 'q1'], dance: ['k0', 'k1', 'q2', 'v3', 'm1'], slap: ['m3', 'bors', 'v1', 'q3'], above: ['elder', 'galen', 'haldor', 'bors', 'v0', 'v1', 'v2', 'v3', 'k0', 'k1', 'm1', 'm3', 'q0', 'q1', 'q2', 'q3'] };      // (a clapped shoulder is posed before the hand that lands on it)
// the houses at each shot (a montage: each cut is some hours on). Per house [walls, roof]: a number of blocks set before the shot (their order is the building's), or 1 for all; the live blocks and the stand cells come in on top (B-17).
const ALL = 1, HOUSE = { walls: [[18, 0], [20, 0], [10, 0], [26, 0]], toss: [[ALL, 0], [ALL, 0], [ALL, 0], [ALL, 0]], roofs: [[ALL, ALL], [ALL, 18], [ALL, ALL], [ALL, ALL]] };
HOUSE.set = HOUSE.walls;
const BEAM_AT = S.bundles - .01;
function housesAt(t) {
  const nm = shotAt(t).name, st = HOUSE[nm] ?? [[ALL, ALL], [ALL, ALL], [ALL, ALL], [ALL, ALL]];
  houses.forEach((h, i) => {
    const hold = new Set([...HOLD[i], ...(HOLES[nm] ?? []).filter(b => b.house === i)]), shown = new Map();
    for (const [b, down] of LIVE) if (b.house === i && t >= down) { const o = NEAR.get(b), k = .34 + .66 * (o ? sm(down + .3, down + .65, t) : sm(down, down + .22, t)); shown.set(b, o ? [k, o[0] * (1 - k) / .66, o[1] * (1 - k) / .66] : k); }
    const n = (arr, k) => (k === ALL ? 1 : k / Math.max(1, arr.filter(b => !hold.has(b)).length));
    h.set(n(h.walls, st[i][0]), n(h.roof, st[i][1]), hold, shown);
  });
}
function beamAtRidge(t) { const b = sets.beam; if (t < BEAM_AT) { b.visible = false; return; } const [x, y, z] = at(-.5, Y0 + 5.34, -8.5); b.position.set(x, y, z); b.rotation.set(0, PI / 2, 0); b.scale.set(1, 1, 1); b.visible = true; b.updateMatrixWorld(true); }
const SUN_FIRE = { dir: [-.86, .22, .18], color: '#ff9a52', intensity: 1.7, shadow: .9, soft: .05 };      // LOOK L3: the low light behind the burning roofs (clip 9's)
const IGN = i => E.FLASH - 2.6 + .24 * i;
function bodiesAt(t) {
  const nm = shotAt(t).name, vis = new Set(VIS[nm] ?? []);
  for (const f of cast) f.visible = false; for (const w of Object.values(workers)) w.mesh.visible = false; KEY.visible = false; for (const s of Object.values(sacks)) s.visible = false;
  sets.smokeAt(t); housesAt(t); beamAtRidge(t); sets.roofsAt(nm === 'flash' ? t : -99, IGN);
  for (const pl of piles) pl.meshes.forEach((m, i) => { const tk = pl.takes.find(k => k.idx === i); m.visible = t >= pl.from && t < pl.to && !(tk && t >= tk.t); });
  if (nm === 'flash') return;
  for (const name of vis) {
    const f = byName[name], pf = (nm === 'hail' && HAIL[name]) || PF[name];
    if (nm === 'bundles' && WALKS[name]) { const lx = WALKS[name](t).x - OX; figAt(f, WALKS[name], pf, idle[name](t), t, 0, name === 'v0' ? sm(4.0, 2.7, lx) * sm(-.2, .8, lx) : 0); sacks[name].visible = true; continue; }
    const { s, rt } = stillAt(nm, name);
    let base = idle[name](t);
    if (name === 'elder') base = mixP(base, A.addPose(REST, { lean: .1, spine: .06, headPitch: .12 }), nm === 'keyC' || nm === 'above' ? .2 : .45, f);
    figAt(f, rt, pf, base, t, s.dy + hopAt(name, t));
  }
  // the carried blocks: in the mason's fist from the grab to the set; m1's block flies to m2, who takes it in two hands and then sets it
  for (const w of Object.values(workers)) { if (!vis.has(w.name)) continue; for (const ev of w.events) if (t >= ev.grab && t < ev.down) { w.mesh.material = mats[ev.mat]; w.mesh.visible = true; w.fig[ev.side === 'L' ? 'handL' : 'handR'].getWorldPosition(w.mesh.position); const o = heldOff(ev, t); w.mesh.position.x += o[0]; w.mesh.position.y += o[1]; w.mesh.position.z += o[2]; } }
  if (vis.has('m1')) { const w = worker('m1'), m = w.mesh;
    if (t >= pkT.grab && t < tossM.release) { m.material = mats.stone; m.visible = true; masons[1].handR.getWorldPosition(m.position); m.position.y -= .08; m.rotation.z = 0; }
    else if (t >= tossM.release && t < tCaught) { m.material = mats.stone; m.visible = true; fly.at(t - tossM.release, m.position); m.rotation.z = -(t - tossM.release) * 7; } }
  if (vis.has('m2') && t >= tCaught && t < putM.down) { const w = worker('m2'), m = w.mesh; m.material = mats.stone; m.rotation.z = 0; m.visible = true; masons[2].handR.getWorldPosition(m.position); if (t < catchM.end) { const o = masons[2].handL.getWorldPosition(V(0, 0, 0)); m.position.lerp(o, .5); } m.position.y -= .08; }
  // the key: in Galen's left fist from the give, in the elder's right hand once taken (to the end of the clip)
  if (t >= E.KEY - .2 && (vis.has('galen') || vis.has('elder'))) { const ho = t >= giveM.taken ? elder.handR : galen.handL; if (KEY.parent !== ho) ho.add(KEY); KEY.visible = true; }
}

// ================================================================== faces (FACE S4: each its own)
const actors = Object.fromEntries(cast.map(f => [f.name, f]));
const toE = () => headOf(elder), toG = () => headOf(galen);
const face = faceScript({ cast: actors, duration: END, cuts: SHOTS.slice(1).map(s => s.at),
  opening: { elder: 'grief', galen: 'calm', haldor: 'smile', bors: 'smile', v0: 'calm', v1: 'doubt', v2: 'calm', v3: 'notice', k0: 'smile', k1: 'smile', m0: 'resolve', m1: 'smile', m2: 'smile', m3: 'calm' },
  beats: [
    { who: 'm0', t: 0, emotion: 'resolve', amount: .7, look: () => V(...BL(1, 1, 4, 0).p), snap: true }, { who: 'm0', t: 8.6, emotion: 'smile', amount: .6 }, { who: 'm3', t: 0, emotion: 'resolve', amount: .6, look: () => V(...BL(1, 3, 4, 0).p), snap: true },
    { who: 'm1', t: S.toss, emotion: 'smile', amount: .8, look: () => CATCH, snap: true }, { who: 'm2', t: S.toss, emotion: 'notice', amount: .7, look: () => FROM_T, snap: true }, { who: 'm2', t: tCaught, emotion: 'joy', amount: .9, look: () => FROM_T }, { who: 'm1', t: tCaught + .2, emotion: 'joy', amount: .8, look: () => CATCH },
    { who: 'v0', t: S.bundles, emotion: 'smile', amount: .7, snap: true }, { who: 'v1', t: S.bundles + .3, emotion: 'joy', amount: .6, snap: true }, { who: 'k0', t: S.bundles + .6, emotion: 'joy', amount: .9, snap: true },
    { who: 'elder', t: S.keyA, emotion: 'doubt', amount: .6, look: toG, snap: true }, { who: 'galen', t: S.keyA, emotion: 'resolve', amount: .7, look: toE, snap: true },
    { who: 'galen', t: E.KEY - .3, emotion: 'smile', amount: .6, look: toE }, { who: 'elder', t: E.KEY, emotion: 'surprise', amount: .7, look: toG }, { who: 'elder', t: S.keyC, emotion: 'joy', amount: 1, look: toG, blink: false },
    { who: 'haldor', t: S.cheer, emotion: 'joy', amount: .9 }, { who: 'bors', t: S.cheer, emotion: 'smile', amount: 1 }, { who: 'v0', t: S.cheer, emotion: 'joy', amount: 1 }, { who: 'v2', t: S.cheer, emotion: 'joy', amount: .8 }, { who: 'k1', t: S.cheer, emotion: 'joy', amount: 1 }, { who: 'v1', t: S.cheer + .5, emotion: 'smile', amount: 1 },
    ...[['haldor', S.hail, .9], ['v0', S.hail, 1], ['v2', S.hail, 1], ['q0', S.hail, .9], ['q1', S.hail, .8], ['k0', S.dance, 1], ['k1', S.dance, 1], ['q2', S.dance, .9], ['v3', S.dance, .8], ['m1', S.dance, .9], ['bors', S.slap, 1], ['m3', S.slap, 1], ['v1', S.slap, .9], ['q3', S.slap, .8]].map(([who, t, amount]) => ({ who, t, emotion: 'joy', amount, snap: true })),
  ],
  lines: LINES.map(l => ({ ...l, to: l.who === 'galen' ? 'elder' : 'haldor', emotion: l.who === 'galen' ? 'resolve' : 'joy', amount: l.who === 'galen' ? .7 : 1, after: l.who === 'galen' ? 'smile' : 'smile' })) });
const FACES = { walls: [], set: ['m0', 'm3'], toss: ['m1', 'm2'], roofs: ['m0', 'm1', 'm2'], bundles: ['v0', 'v1', 'k0'], keyA: ['elder', 'galen'], flash: [], keyB: ['galen', 'elder'], key2: ['elder', 'galen'], keyC: ['elder'], cheer: ['v0', 'v2', 'k1', 'haldor', 'bors'], hail: ['haldor', 'v0', 'v2', 'q0', 'q1'], dance: ['k0', 'k1', 'q2', 'v3', 'm1'], slap: ['bors', 'm3', 'v1', 'q3'], above: [] };
function applyFaces(t, names) { const on = names.filter(n => actors[n].visible); for (const n of on) actors[n].updateMatrixWorld(true); face.apply(t, on, { headShare: .22 }); }
const directors = { stonehill: t => { bodiesAt(t); applyFaces(t, FACES[shotAt(t).name] ?? []); sets.light(); } };

// ================================================================== the lenses
const fixed = (pos, look, fov, rate = .01, from = 0) => pushIn(() => ({ pos, look, fov }), { from, rate });
const fl = keys => Camera.flight(keys.map(k => ({ t: k[0], pos: P(...k[1]).toArray(), look: P(...k[2]).toArray(), fov: k[3], roll: 0 })));
const aboveF = fl([[S.above, [15, G_ + 8, 7], [4.5, G_ + 1.6, -3], 44], [S.above + 1.1, [17, G_ + 10.5, 8.5], [3.5, G_ + 2, -3.4], 44], [S.above + 2.4, [20, G_ + 14, 10.5], [2, G_ + 2.6, -4], 44]]);      // (B-38: from the crowd up and away over the roofs)
const AW = sets.AW, G0W = 4;
const CAMS = {
  walls: fixed(P(3.4, G_ + 6.0, -2.6), P(-.5, G_ + .7, -6.2), 38, .004, S.walls),      // (high enough to see over the cobble course into the strip where they work)      // (nearer, B-17: the masons at their courses)
  set: fixed(P(1.6, G_ + 4.5, -3.5), P(-.5, G_ + .8, -6.2), 32, .006, S.set),
  toss: fixed(P(-1.4, G_ + 2.6, 15.2), P(-1.5, G_ + 2.9, 9.0), 40, .004, S.toss),
  roofs: truck(fixed(P(7.6, G_ + 5.6, -2.0), P(-.6, G_ + 3.9, -7.2), 40, 0, S.roofs), { from: S.roofs, up: .3, along: .12, pan: 0 }),      // CAM S3 `crowd`: from above, the crane that keeps looking at the same roofs
  bundles: truck(fixed(P(8.6, G_ + 1.5, -5.4), P(1.8, G_ + 1.4, -8.5), 40, 0, S.bundles), { from: S.bundles, across: .65 }),      // CAM S2 `line`: a dolly of .65 m/s along the line of families at the doors
  keyA: fixed(P(5.1, G_ + 1.62, -1.2), P(5.1, G_ + 1.6, -6.0), 36, .004, S.keyA),
  flash: fixed(V(...AW(26, G0W + 2.4, 5)), V(...AW(-18, G0W + 5.5, -4)), 40, .004, S.flash),
  keyB: fixed(P(3.4, G_ + 1.66, -3.2), P(5.7, G_ + 1.64, -6.0), 30, .006, S.keyB),
  key2: fixed(P(5.1, G_ + 1.5, -2.2), P(5.1, G_ + 1.4, -6.0), 46, .006, S.key2),
  keyC: fixed(P(7.7, G_ + 1.62, -3.6), P(4.6, G_ + 1.6, -6.0), 30, .006, S.keyC),
  cheer: fixed(P(5.8, G_ + 1.3, 2.4), P(5.8, G_ + 1.9, -3.2), 44, .006, S.cheer),
  above: t => aboveF(t),
  hail: fixed(P(5.3, G_ + 1.15, .2), P(5.8, G_ + 1.55, -3.4), 42, .02, S.hail),
  dance: fixed(P(9.0, G_ + .85, -.5), P(5.4, G_ + 1.25, -.9), 44, .02, S.dance),
  slap: fixed(P(5.3, G_ + 1.6, -.4), P(5.75, G_ + 1.55, -3.6), 36, .02, S.slap),
};
const shots = SHOTS.map(shot => ({ ...shot, cam: (t, k) => { const nn = .3; if (stage.camera.near !== nn) { stage.camera.near = nn; stage.camera.updateProjectionMatrix(); } return CAMS[shot.name](t, k); } }));
const SUBJ = { walls: [masons[0]], set: [masons[0], masons[3]], toss: [masons[1], masons[2]], roofs: [masons[0], masons[1]], bundles: [vill[0], vill[1]], keyA: [galen, elder], flash: [], keyB: [galen], key2: [elder, galen], keyC: [elder], cheer: [vill[0], haldor], hail: [haldor, vill[0]], dance: [kids[0], kids[1]], slap: [bors, masons[3]], above: [haldor] };
const CLOSE = ['set', 'toss', 'keyA', 'keyB', 'key2', 'keyC', 'bundles', 'cheer', 'hail', 'dance', 'slap'];
const SUN_AM = { dir: [.62, .5, .32], color: '#ffe6c0', intensity: 2.1, shadow: .9, soft: .05 };                       // LOOK N1: a soft, warm morning, the day of the building
const GOLD = new Set(['cheer', 'hail', 'dance', 'slap', 'above']);
const rig = createLookRig(stage, { default: 'natural' });
const litShots = rig.shots(shots.map(sh => ({ ...sh, look: GOLD.has(sh.name) ? { name: 'goldenHour', subject: SUBJ[sh.name], sources: [], close: CLOSE.includes(sh.name), exposure: ({ above: 1.6, gold: 1.35, cheer: 1.2 })[sh.name] ?? 1.2 }
  : { name: 'natural', time: 'day', sun: sh.name === 'flash' ? SUN_FIRE : SUN_AM, subject: SUBJ[sh.name], sources: [], close: CLOSE.includes(sh.name), exposure: sh.name === 'flash' ? .95 : 1.2 } })));

compactCast(cast, { skipHidden: true });
const SOUND = makeSound({ downs: DOWNS });
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 1212, ...MIX, ...opts });
console.log('clip12', JSON.stringify({ GYT, Y0, TOPY, houses: houses.length, tCaught: +tCaught.toFixed(2), downs: DOWNS.map(x => +x.toFixed(2)) }));
await director.mount({ shots: litShots, light: (site, t) => sets.light(site, t), directors, soundtrack, wavBase64 });
Object.assign(window.pilot, { cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS, debug: { stage, sets, haldor, galen, bors, elder, vill, kids, masons, soldiers, houses, bodiesAt, housesAt, GYT, Y0, headOf, workers, piles, LIVE, KEY, CATCH, FROM_T, tossM, tCaught } });
