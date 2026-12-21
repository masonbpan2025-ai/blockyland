// Generates clips/clip02/archery.js from src/cinema/skillTests/archeryMoves.js (the archery test's moves and cameras), for clip 2 (I.1, B-10, 2026-12-18): the night at
// Yan's gate is the archery test's Acts III and V on the gate (S4: the volley in the rammers' boards; S7-S9: the champion through the kneeling line's arrows, Aaron's
// last shot). The test's code is kept as it is; only its marks are taken from the caller (opts.marks) and two switches are added. What changed, each with its reason:
//   marks.TX, marks.SM          the shield line (Act III) is the rammers' board men at the ram, 6 m before the wall, not 70 m off
//   marks.orderLate, marks.see  the order comes 1.2 s later and the boards come up 0.7 s BEFORE it (the archers are on the wall 6 m over the boards: the arrows
//                               are there in 0.2 s, not 1.6 s, so the men must see the archers rise, not the arrows come)
//   marks.back                  the standing row is 1.05 m behind the kneeling one, not 1.75 (the wall-walk is two blocks deep)
//   marks.CAP                   the captain (Aaron) stands in the gate's passage, not beside the rank: he shoots the last arrow from the breach
//   marks.from                  the champion comes on from 16 m before the rank, not 27.5 (the host stands 14 m before the wall)
//   marks.noWalk                Act IV is not played: its three walkers shoot their Act V arrows from their places in the rank (on the wall), not from the flank
//   opts.all                    every figure of a scene is posed in every shot (the clip's lenses see the rank, the shield line and the champion together);
//                               the captain is posed in Act III only in the test's own two shots of him (rank, order), which the clip does not play
//   node src/cinema/broken-blocks/episode-3/clips/clip02/gen-archery.mjs
import fs from 'node:fs';
const SRC = 'src/cinema/skillTests/archeryMoves.js', OUT = 'src/cinema/broken-blocks/episode-3/clips/clip02/archery.js';
let s = fs.readFileSync(SRC, 'utf8').replace(/\r\n/g, '\n');
const rep = (x, y) => { if (!s.includes(x)) throw new Error('not found: ' + x.slice(0, 100)); s = s.replace(x, y); };
// the imports, from clips/clip02/
for (const m of ['cineActing', 'cineArchery', 'cineGait', 'cineCamera', 'cineArcherShot']) rep(`from '../${m}.js'`, `from '../../../../${m}.js'`);
rep("from './archeryStory.js'", "from '../../../../skillTests/archeryStory.js'");
rep("from './bodyGround.js'", "from '../../../../skillTests/bodyGround.js'");
rep("{ GY = 3, pose, root, hands = {}, fault = null })", "{ GY = 3, pose, root, hands = {}, fault = null, all = false, marks = {} })");
rep("const RX = -34, TX = 36, N = archers.length;", "const RX = -34, TX = marks.TX ?? 36, N = archers.length;");
rep("{ x: RX - 1.75 + .15 * ((i * 5) % 3 - 1),", "{ x: RX - (marks.back ?? 1.75) + .15 * ((i * 5) % 3 - 1),");
rep("T_ORD = AT.order + 14 * F;", "T_ORD = AT.order + 14 * F + (marks.orderLate ?? 0);");
rep("const SM = shields.map((_, j) => ({ x: TX + .3 * ((j * 3) % 2), z: -3.3 + 2.2 * j }));", "const SM = marks.SM ?? shields.map((_, j) => ({ x: TX + .3 * ((j * 3) % 2), z: -3.3 + 2.2 * j }));");
rep("const T_SEE = T_ORD + .95;", "const T_SEE = T_ORD + (marks.see ?? .95);");
rep("const CAP = { x: RX + 1.7, z: 8.6, yaw: EASTWARD },", "const CAP = marks.CAP ?? { x: RX + 1.7, z: 8.6, yaw: EASTWARD },");
rep("G_FROM = [RX + 27.5, GZ]", "G_FROM = [RX + (marks.from ?? 27.5), GZ]");
rep("const V0 = AT.comes, GZ = .4,", "const V0 = AT.comes, GZ = marks.GZ ?? .4,");   // (the champion's lane: clip 2 walks him west of the ram and the banner)
rep("WALK.some(w => w.i === a.by) ? flankBody[a.by] : rankBody[a.by]", "(flankBody[a.by] ?? rankBody[a.by])");
rep("const flankBody = Object.fromEntries(WALK.map(", "const flankBody = marks.noWalk ? {} : Object.fromEntries(WALK.map(");
rep("...WALK.filter(w => w.i === i).map((w, n) => walkShot(", "...WALK.filter(w => w.i === i && !marks.noWalk).map((w, n) => walkShot(");
rep("if (line) for (let j = 0; j < shields.length; j++) shieldAt(j, t);", "if (line || all) for (let j = 0; j < shields.length; j++) shieldAt(j, t);");
rep("if (rank) seqA[i].at(t, rankBody[i](t)); else seqA[i].arrowsAt(t); });", "if (rank || all) seqA[i].at(t, rankBody[i](t)); else seqA[i].arrowsAt(t); });");
rep("const id = idAt(t), show = CHAMP_IN[id] ?? [], cap = id === 'last';\n    if (!cap) gorAt(t);", "const id = idAt(t), show = all ? archers.map((_, i) => i) : CHAMP_IN[id] ?? [], cap = all || id === 'last';\n    if (!cap || all) gorAt(t);");
// (round 03, 2026-12-19, the lead's answer to Gemini B-01: each archer at a crenel shoots out through it, one per crenel; the rest are a second rank)
//   marks.markOf(i, mark)       an archer's mark, moved (the stander who takes the east crenel)
//   marks.volley(i)             Act III: { j, off } his board, { gz } the ground square before him, or 'hold' (the second rank: nocked, waiting, never loosed)
//   marks.arrows5(list)         Act V's arrows, each given to an archer whose crenel faces the champion
rep("kneel: false }));\n  const rankBody", "kneel: false })).map((m, i) => marks.markOf ? marks.markOf(i, m) : m);\n  const rankBody");
rep("const rankBody = KA.map((k, i) => standBody(k, MARK[i], [TX, MARK[i].z], { kneel: MARK[i].kneel, seed: 5 + i }));", "const rankBody = KA.map((k, i) => standBody(k, MARK[i], marks.towardOf?.(i, MARK[i], k.hand) ?? [TX, MARK[i].z], { kneel: MARK[i].kneel, seed: 5 + i }));");   // (marks.towardOf: whom a man of the second rank stands side-on to)
rep("const volleyShot = i => {\n    const onShield = i < 8, j = [1, 2, 3, 1, 2, 3, 1, 2][i] ?? 0, off = OFFS[i % OFFS.length];",
  "const volleyShot = i => {\n    const plan = marks.volley ? marks.volley(i) : null;\n" +
  "    if (plan === 'hold') { const B = { ...AR.SHOT, ...ORD[i].beats }, pre = B.hold + B.draw - B.overlap + B.raise + B.nock + B.grasp + B.take, take = ORD[i].release - (pre + B.set) * F;\n" +
  "      return { release: 1e3, target: [TX, GY, MARK[i].z], beats: { ...ORD[i].beats, set: (1e3 - take) / F - pre }, bodyAt: rankBody[i], name: `III: ${archers[i].name} (the second rank, nocked, waiting)`, unseen: true }; }\n" +
  "    const onShield = plan ? plan.j != null : i < 8, j = plan?.j ?? [1, 2, 3, 1, 2, 3, 1, 2][i] ?? 0, off = plan?.off ?? OFFS[i % OFFS.length];");
rep(": [TX - 1.2 + 3.4 * hash(i, 11), GY, -4.6 + 9.6 * hash(i, 12)],", ": [TX - 1.2 + 3.4 * hash(i, 11), GY, plan?.gz ?? -4.6 + 9.6 * hash(i, 12)],");
rep("  const ARROWS5 = [", "  const ARROWS5 = (marks.arrows5 ?? (l => l))([");
rep("{ f: 214, by: 7, part: 'chest', at: [-.24, .34], w: 1.6 },\n  ];", "{ f: 214, by: 7, part: 'chest', at: [-.24, .34], w: 1.6 },\n  ]);");
rep("beats: isWei ? { set: 4, hold: 10 } : { hold: 5 + Math.round(8 * hash(n, 21)) },", "beats: isWei ? { set: 4, hold: 10 } : { hold: a.hold ?? 5 + Math.round(8 * hash(n, 21)) },");   // (a full draw cycle between one archer's shots)
const head = `// GENERATED by clips/clip02/gen-archery.mjs from src/cinema/skillTests/archeryMoves.js (the archery test's moves and cameras): do not edit; change the generator.
// Clip 2 (I.1, B-10, 2026-12-18): the test's code as it is; its marks from the caller (opts.marks) and opts.all (gen-archery.mjs says what changed and why).
`;
fs.writeFileSync(OUT, head + s); console.log('archery.js', (head + s).length);
