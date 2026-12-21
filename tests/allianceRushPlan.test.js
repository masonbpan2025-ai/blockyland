// The Alliance Rush's plan (src/cinema/skillTests/allianceRushPlan.js, allianceRushDragon.js, allianceRushStory.js;
// film/guides/tests/ARMY_RUSH_BATTLE/ANNOTATED_STORY-alliance-rush.md section 2). What a viewer can see, held as numbers:
//   - both hosts stand until the order, and then RUN (film/README.md: a battle runs, 5.6-6 m/s; the engine's rank runs
//     at 5.35 and its knots faster), nobody strolls;
//   - the hoglins leave the front rank behind and are in Chu's line before the foot meet; the fronts meet near 9 s;
//   - Qi's horse gallops, passes the south end of Chu's line and strikes it from behind after 21 s;
//   - the battle is hard, not one-sided: both sides lose men;
//   - only the three ways to fight: a sword or an axe with a shield, a bow, a horse (the hoglins are beasts);
//   - Chu's ground is two blocks higher and a man who runs off its bank falls as a thrown thing does;
//   - the dragon strides, flies, breathes along the alliance's line, is hit, lands where the plan says, and never jumps
//     from one place to another between two frames;
//   - the cut tiles the film, every shot names its reference shot, and the rush is cut across the same seconds.
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeBattle, makeUnits, groundY, PT, GY, TERRACE, BANK, RUN, HOG_RUN, GALLOP, XA0, XC0, CHU_BACK, AL_IDS, CHU_IDS, HOG_IDS, FIELD } from '../src/cinema/skillTests/allianceRushPlan.js';
import { createDragonPlan, BREATH_TO, LANDS, T as DT, dragonArrows, dragonFeet, STEP } from '../src/cinema/skillTests/allianceRushDragon.js';
import { CUT, T as TT, END_OF, S0, sceneClock, FPS } from '../src/cinema/skillTests/allianceRushStory.js';

const B = makeBattle({});
const frameOf = t => Math.round((t - B.from) * B.fps), speedOf = (i, t) => B.record.SPD[frameOf(t) * B.N + i];
const median = a => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
const foot = side => B.men.filter(m => m.side === side && m.kind !== 'horse' && m.unit !== 'qiArch');
const firstBlow = pick => Math.min(...B.blows.filter(pick).map(b => b.t));

test('the hosts: Qi, Luvale and Jin with four hoglins and Qi\'s horse against Chu\'s three blocks and its wing', () => {
  const ids = makeUnits().map(u => u.id);
  for (const id of [...AL_IDS, ...CHU_IDS, ...HOG_IDS, 'qiCav', 'qiArch']) assert.ok(ids.includes(id), `no unit ${id}`);
  assert.ok(AL_IDS.some(id => /^lu/.test(id)) && AL_IDS.some(id => /^qi/.test(id)) && AL_IDS.some(id => /^jin/.test(id)));
  const al = B.men.filter(m => m.side === 'al').length, chu = B.men.filter(m => m.side === 'chu').length;
  assert.ok(Math.abs(al - chu) <= 12, `the hosts are of a size: ${al} against ${chu}`);
  for (const u of makeUnits()) assert.ok(u.kind === 'horse' || ['sword', 'axe', 'bow', undefined].includes(u.weapon), `${u.id}: ${u.weapon}`);
});

test('both hosts stand until the order; Chu has marched up to its bank and stopped', () => {
  for (const m of foot('al')) assert.ok(speedOf(m.idx, -1) < .3, `${m.id} moves before the order`);
  for (const m of foot('chu')) { assert.ok(speedOf(m.idx, -1) < .3, `${m.id} moves before the order`); assert.ok(B.where(m.idx, -1).x >= XC0 - 1, `${m.id} is not on the terrace`); }
  const march = median(foot('chu').map(m => speedOf(m.idx, (PT.chuIn + PT.chuHalt) / 2)));
  assert.ok(march > 1.2 && march < 2.6, `Chu comes on at a march: ${march.toFixed(2)} m/s`);
  assert.ok(Math.abs(CHU_BACK / (PT.chuHalt - PT.chuIn) - 1.8) < .1);
});

test('after the order everybody runs: nobody strolls, and no rank is slower than the run', () => {
  for (const side of ['al', 'chu']) for (const t of [3, 5, 7]) {
    const sp = foot(side).filter(m => B.state(m.idx, t).dead === 0).map(m => speedOf(m.idx, t));
    assert.ok(median(sp) >= RUN - .3 && median(sp) <= 6.4, `${side} at ${t} s: median ${median(sp).toFixed(2)} m/s`);
    const slow = sp.filter(v => v < 3.5).length; assert.ok(slow <= sp.length * .03, `${side} at ${t} s: ${slow} of ${sp.length} below 3.5 m/s`);
  }
});

test('the hoglins leave the rank behind and are in Chu\'s line before the foot; the fronts meet near 9 s', () => {
  const idx = new Set(B.men.filter(m => HOG_IDS.includes(m.unit)).map(m => m.idx)), isFoot = i => B.men[i].kind !== 'horse';
  for (const i of idx) assert.ok(speedOf(i, PT.hogCharge + 1) > HOG_RUN - 1, `a hoglin at ${speedOf(i, PT.hogCharge + 1).toFixed(1)} m/s`);
  const hog = firstBlow(b => idx.has(b.by)), meet = firstBlow(b => isFoot(b.by) && isFoot(b.to));
  assert.ok(hog < meet, `the first tusk (${hog.toFixed(2)}) is before the first blade (${meet.toFixed(2)})`);
  assert.ok(Math.abs(meet - PT.meet) < 1.0, `the fronts meet at ${meet.toFixed(2)} s`);
  // the hoglins put Chu men down or throw them: every one of them, by 14 s
  for (const i of idx) assert.ok(B.blows.some(b => b.by === i && b.t < 14), 'a hoglin that never reaches Chu');
});

test('Qi\'s horse gallops round the south end and strikes Chu from behind', () => {
  const cav = B.men.filter(m => m.unit === 'qiCav');
  assert.ok(median(cav.map(m => speedOf(m.idx, 7))) > GALLOP.v - 1.5, 'the horse is not at the gallop at 7 s');
  assert.ok(median(cav.map(m => B.horseOf(m.idx, 12).x)) > 20, 'the horse has not passed Chu\'s line by 12 s');
  const ids = new Set(cav.map(m => m.idx)), late = B.blows.filter(b => ids.has(b.by) && b.t > PT.cavStrike - .5 && b.t < 26);
  assert.ok(late.length >= 3, `only ${late.length} blows from the saddle after ${PT.cavStrike} s`);
});

test('a hard battle, not a one-sided one: both sides lose men, neither is wiped out', () => {
  for (const [t, lo, hi] of [[12, .03, .3], [30, .2, .75]]) for (const side of ['al', 'chu']) {
    const n = B.men.filter(m => m.side === side).length, down = B.downs.filter(d => d.side === side && d.t <= t).length;
    assert.ok(down / n >= lo && down / n <= hi, `${side} by ${t} s: ${down} of ${n} down`);
  }
});

test('Chu\'s ground: a terrace two blocks up, and the arc of a man who runs off its bank', () => {
  assert.equal(groundY(BANK + .01), GY + TERRACE); assert.equal(groundY(BANK - 30), GY);
  let prev = groundY(BANK); for (let d = .1; d < 6; d += .1) { const y = groundY(BANK - d); assert.ok(y <= prev + 1e-9 && y >= GY, `the arc at ${d.toFixed(1)} m`); prev = y; }
  const land = Array.from({ length: 80 }, (_, k) => k * .1).find(d => groundY(BANK - d) === GY);
  assert.ok(Math.abs(land - RUN * Math.sqrt(2 * TERRACE / 9.8)) < .15, `he lands ${land} m out`);
  // the dragon's way down: a step a block high cut into the bank
  assert.equal(dragonFeet(STEP.x[1] + 1), GY + TERRACE); assert.equal(dragonFeet((STEP.x[0] + STEP.x[1]) / 2), GY + TERRACE / 2); assert.equal(dragonFeet(STEP.x[0] - 1), GY);
});

test('the dragon: it strides, flies, breathes on the alliance\'s line, is hit, and lands where the plan says', () => {
  const DP = createDragonPlan(), at = s => DP.at(s), h = s => at(s).y - GY;
  assert.ok(at(-5).x > XC0 + 8 && h(-5) <= TERRACE + .2, 'it stands behind Chu\'s centre before the order');
  assert.ok(at(4).x < at(1).x - 12, 'it runs with the host');
  for (const s of [7.5, 9.5, 12, 18, 24, 27]) assert.ok(h(s) > 8, `in the air at ${s} s (${h(s).toFixed(1)} m)`);
  for (const s of [30.5, 33, 36]) { const d = at(s); assert.ok(h(s) < .5 && Math.hypot(d.x - LANDS[0], d.z - LANDS[1]) < 4, `on the ground at its place at ${s} s`); }
  // the breath: from over the field down onto the alliance's rear ranks, swept south along them
  for (let k = 0; k <= 8; k++) { const s = DT.breath[0] + (DT.breath[1] - DT.breath[0]) * k / 8, g = BREATH_TO(s), d = at(s);
    assert.ok(g[0] > -7 && g[0] < 0 && g[1] === GY, `the breath lands on the alliance's side (${g[0].toFixed(1)})`);
    assert.ok(Math.hypot(d.x - g[0], d.z - g[2]) < 22, `it breathes on what is under and ahead of it (${Math.hypot(d.x - g[0], d.z - g[2]).toFixed(1)} m off)`);
    if (k > 0 && k < 8) assert.ok((d.jaw ?? 0) > .5, `its jaws are open at ${s.toFixed(2)} s`); }
  assert.ok((at(DT.breath[1] + 1).jaw ?? 0) < .2, 'its jaws close when the breath stops');
  assert.ok(BREATH_TO(DT.breath[1])[2] - BREATH_TO(DT.breath[0])[2] > 20, 'it is swept along the line');
  // never a jump: the body moves less than 1.2 m between two frames (0.8 at its fastest, in the dive)
  let worst = 0; for (let s = PT.from + 1; s < 37; s += 1 / 30) { const a = at(s), b = at(s + 1 / 30); worst = Math.max(worst, Math.hypot(b.x - a.x, b.y + b.up - a.y - a.up, b.z - a.z)); }
  assert.ok(worst < 1.2, `the dragon moves ${worst.toFixed(2)} m in a frame`);
  for (let s = PT.from; s < 37; s += .25) { const d = at(s); for (const k of ['x', 'y', 'z', 'yaw', 'up']) assert.ok(Number.isFinite(d[k]), `${k} at ${s}`); }
});

test('the arrows at the dragon: loosed after the order, in its hide within half a second of each other, some missing', () => {
  const list = dragonArrows({ ranks: [[-30, 0], [-30, 3]], n: 12, seed: 7 }), hits = list.filter(a => a.part);
  assert.ok(hits.length >= 6 && hits.length < list.length, 'most arrive, some miss');
  for (const a of list) { assert.ok(a.t1 > DT.hit - .2 && a.t1 < DT.hit + .5, `arrives at ${a.t1}`); assert.ok(a.t0 < a.t1 - .5, 'an arrow needs its flight'); }
  assert.ok(new Set(hits.map(a => a.part)).size >= 3, 'not all in one place');
});

test('the cut: it tiles the film, every shot names its reference shot and its skill, the rush is cut across the same seconds', () => {
  let t = 0; for (const s of CUT) { assert.ok(Math.abs(s.at - t) < 1e-6, `${s.id} begins at ${s.at}, not ${t}`); t = END_OF[s.id]; assert.ok(s.ref && s.skill && s.name, `${s.id} names its reference`); }
  assert.ok(Math.abs(t - TT.END) < 1e-6 && TT.END > 45 && TT.END < 90, `the film is ${TT.END.toFixed(1)} s`);
  assert.equal(new Set(CUT.map(s => s.id)).size, CUT.length);
  const rush = CUT.filter(s => s.act === 'II'); assert.ok(rush.length >= 8, 'the rush in eight views or more');
  for (const s of rush) assert.ok(S0[s.id] > -.5 && S0[s.id] + (END_OF[s.id] - s.at) < PT.meet + .2, `${s.id} is before the meeting`);
  assert.ok(new Set(rush.map(s => s.name)).size === rush.length);
  const med = (() => { const a = CUT.map(s => END_OF[s.id] - s.at).sort((x, y) => x - y); return a[Math.floor(a.length / 2)]; })();
  assert.ok(med >= 1.2 && med <= 2.5, `battle pace: a median shot of ${med.toFixed(2)} s`);
  assert.ok(Math.abs(sceneClock(TT.meet + 1) - (S0.meet + 1)) < 1e-6 && Math.abs(S0.meet + 42 / FPS - (PT.meet + .1)) < .15, 'the first blow of the film is 42 frames into the meeting');
  // after the meeting the battle's clock only goes forward
  const later = CUT.slice(CUT.findIndex(s => s.id === 'meet')); for (let i = 1; i < later.length; i++) assert.ok(S0[later[i].id] >= S0[later[i - 1].id], `${later[i].id} goes back in time`);
  assert.ok(FIELD.dragonLands[0] === LANDS[0]);
});

// ------------------------------------------------------------------ round 02
test('the second wave: each wing has a reserve behind it that runs from the order and reaches the fight after the first clash', async () => {
  const { SUPPORT } = await import('../src/cinema/skillTests/allianceRushPlan.js');
  const B = makeBattle(), ids = SUPPORT.map(u => u[0]);
  assert.ok(ids.length >= 6 && SUPPORT.filter(u => u[1] === 'al').length >= 3 && SUPPORT.filter(u => u[1] === 'chu').length >= 3, 'three reserves a side');
  for (const id of ids) { const men = B.men.filter(m => m.unit === id); assert.ok(men.length >= 6, `${id}: ${men.length} men`);
    const at3 = men.map(m => B.state(m.idx, 3).speed), slow = at3.filter(v => v < 3.5).length; assert.equal(slow, 0, `${id}: at 3 s every man runs (${slow} of ${men.length} under 3.5 m/s)`); }
  // the meeting is not one thin band: 12 s in, men are fighting at more than one depth of the wing's ground
  const xs = B.men.filter(m => m.kind !== 'horse').map(m => B.state(m.idx, 14)).filter(s => s.fighting && s.z > 30 && s.z < 62).map(s => s.x);
  assert.ok(xs.length >= 20 && Math.max(...xs) - Math.min(...xs) > 3,   // (two ranks' depth in the plan's own men: 30 over 3.7 m; the background pairs of allianceRushBackdrop.js stand over 14 m more)
    `at 14 s ${xs.length} men fight on the wing, over ${(Math.max(...xs) - Math.min(...xs)).toFixed(1)} m of depth`);
});

test('the captions fit beside the fps pill: none over 66 characters', async () => {
  const { caption } = await import('../src/cinema/skillTests/allianceRushStory.js');
  const long = CUT.map(s => caption(s)).filter(c => c.length > 66);
  assert.deepEqual(long, []);
});

test('the fights at the meeting are played on one clock: the cuts between their shots skip nothing and repeat nothing', () => {
  // from the first clash to the cut that ends the duel, a shot begins on the battle second the shot before it ended on (the slow-motion shot runs the battle's clock slower, and is the one exception)
  const ids = ['meet', 'clashB', 'apart', 'bind', 'breath', 'bash', 'kick', 'back', 'duck', 'cut', 'slow'];
  for (let i = 1; i < ids.length; i++) { const a = ids[i - 1], b = ids[i], end = S0[a] + (END_OF[a] - TT[a]); assert.ok(Math.abs(S0[b] - end) < 1e-6, `${b} begins at ${S0[b]} where ${a} ends (${end.toFixed(3)})`); }
  assert.ok(S0.tossed > S0.slow && S0.tossed - S0.slow < 1.4, 'the slow-motion shot spends less of the battle than of the film');
});

test('the background fights: real exchanges with nobody cut, each slot opened and shut on a cut, no two in one place', async () => {
  const { LOOPS, SLOTS, slotWindow } = await import('../src/cinema/skillTests/allianceRushBackdrop.js').catch(e => { if (/document|window|navigator|canvas/i.test(String(e))) return {}; throw e; });
  if (!LOOPS) return;   // (the module draws: without a document it does not load; the page's probe checks it)
  for (const [k, L] of Object.entries(LOOPS)) { const blows = L.script.filter(e => e.blow);
    assert.ok(blows.length >= 4, `loop ${k}: ${blows.length} exchanges`); assert.ok(blows.some(e => e.by === 'a') && blows.some(e => e.by === 'b'), 'both men strike');
    for (const e of blows) assert.ok(e.on === 'board' || e.take === 'parry' || e.take === 'brace' || e.blow === 'bash', `loop ${k}: the ${e.blow} on frame ${e.f} lands on a board or a blade, or is a bash (a blade in a body ends a soldier)`);
    assert.ok(L.script.at(-1).home, 'the loop ends where it began'); }
  const cuts = new Set(CUT.map(s => S0[s.id].toFixed(3)));
  for (const sl of SLOTS) { const [from, to] = slotWindow(sl); assert.ok(cuts.has(from.toFixed(3)), `the slot at ${sl[0]}, ${sl[1]} comes on a cut`); assert.ok(to === Infinity || cuts.has(to.toFixed(3)), 'and goes on one'); assert.ok(from >= S0.clashB - 1e-6, 'no pair fights before the hosts have met'); }
  for (let i = 0; i < SLOTS.length; i++) for (let j = i + 1; j < SLOTS.length; j++) { const a = SLOTS[i], b = SLOTS[j], [a0, a1] = slotWindow(a), [b0, b1] = slotWindow(b);
    if (a0 < b1 && b0 < a1) assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) > 3.4, `the pairs at ${a[0]}, ${a[1]} and ${b[0]}, ${b[1]} are ${Math.hypot(a[0] - b[0], a[1] - b[1]).toFixed(1)} m apart`); }
});
