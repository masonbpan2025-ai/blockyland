// The Alliance Rush: the fighting round the fights the lens is on (round 02; FIX-BRIEF section 2).
// The fight-scenes skill's way, as its own test builds it (fightScenesMoves.js, "ten fighters behind it"): pairs made by
// cineMelee.createPair from the sword-fight kits (every contact stood by the engine: a cut on a board, a bash that
// staggers, a cut parried), baked once (bakePair) and played by instanced copies (crowdOf + createBackdrop), each slot at
// its own frame of a loop. Nobody in a slot stands or waits. The slots are places on the field the scripted figures and
// the beasts do not cross while the slot is there (round-02/tools/slots.js measures it on the page), and each comes and
// goes on a cut. The battle's own copies give way to a slot (allianceRushCrowds draw, `drop`).
import * as T from 'three';
import * as IF from '../ironFigure.js';
import * as A from '../cineActing.js';
import * as S from '../cineSwordFight.js';
import * as M from '../cineMelee.js';
import * as SF from '../cineFigureSurface.js';
import { modelCrowd } from '../cineCrowd.js';
import { S0 } from './allianceRushStory.js';

const F = 1 / 30;
/** The exchanges of the two loops: sword and board against sword and board, nobody cut (a blade in a body ends a soldier: a loop has none). */
export const LOOPS = {
  A: { frames: 176, start: 1.5, script: [
    { f: 24, by: 'b', blow: 'cut', on: 'board', take: 'brace' }, { f: 58, by: 'a', blow: 'bash', take: 'stagger', push: .6 },
    { f: 98, by: 'b', blow: 'cut', take: 'parry', hold: 10 }, { f: 138, by: 'a', blow: 'cut', on: 'board', take: 'brace' }, { f: 174, home: true, over: 26 } ] },
  B: { frames: 174, start: 1.3, script: [
    { f: 22, by: 'a', blow: 'cut', take: 'parry', hold: 8 }, { f: 60, by: 'b', blow: 'cut', on: 'board', take: 'brace' },
    { f: 96, by: 'b', blow: 'bash', take: 'stagger', push: .7 }, { f: 140, by: 'a', blow: 'cut', on: 'board', take: 'brace' }, { f: 172, home: true, over: 18 } ] },
};
/**
 * Where the pairs fight and when (battle seconds; every window opens and shuts on a cut). [x, z, yaw, loop, phase, who, from, to]:
 * a pair's first man (the alliance's) is on the west at yaw 0, as the two fronts met. Three groups: behind the duel and
 * the shield fight (north of them, off the lane the piglins run and the hoglin comes back on), behind the hoglin's pass,
 * and behind the leap; a far band stays from the meeting to the end.
 */
export const SLOTS = [
  // behind the duel, the breath and the shield fight: from the first clash to the hoglin's pass
  [-1.0, 45.7, .15, 'A', 0, 'lu', 'clashB', 'tossed'], [3.9, 46.6, -.2, 'B', 40, 'qi', 'clashB', 'tossed'],
  [1.6, 41.4, -.35, 'B', 120, 'lu', 'apart', 'tossed'], [-2.2, 38.4, .3, 'A', 60, 'qi', 'clashB', 'saddleCut'],
  [11.6, 40.6, .4, 'A', 140, 'lu', 'breath', 'leap'],
  // behind the hoglin's pass and the man it throws
  [8.2, 38.2, -.3, 'B', 75, 'qi', 'tossed', 'saddleCut'],
  // behind the leap and the man on his back
  [13.2, 43.6, .2, 'B', 150, 'lu', 'leap', 'saddleCut'], [20.6, 44.4, -.25, 'A', 110, 'qi', 'leap', 'saddleCut'], [24.4, 41.2, .35, 'B', 30, 'lu', 'leap', 'dragonLands'],
  // the far band, small: from the meeting on
  [4.5, 31.5, .3, 'A', 35, 'qi', 'clashB', 'dragonHit'], [-1.5, 27.4, .1, 'B', 5, 'qi', 'clashB', 'dragonHit'],
  [2.5, 62.5, -.2, 'A', 70, 'lu', 'clashB', 'saddleCut'], [8.5, 65.5, .3, 'B', 130, 'qi', 'apart', 'saddleCut'],
  // round the dragon on the ground (reference shot 28: it stands among the fighting): from its landing to the end
  [-1.5, 44.5, .2, 'A', 15, 'qi', 'dragonGround', 'END'], [6.5, 43.8, -.3, 'B', 85, 'lu', 'dragonGround', 'END'], [-6.8, 64.6, .25, 'A', 125, 'qi', 'dragonGround', 'END'],
  [-22.5, 60.5, -.2, 'B', 50, 'lu', 'dragonGround', 'END'], [-25.5, 47.5, .3, 'A', 160, 'qi', 'dragonGround', 'END'], [-8.5, 36.5, -.15, 'B', 100, 'lu', 'dragonGround', 'END'],
  [-.2, 63.6, -.3, 'B', 65, 'qi', 'dragonGround', 'END'], [13.5, 51.5, .2, 'A', 45, 'lu', 'dragonGround', 'END'],   // (in the lens of the dragon on the ground, left of it; and behind the captain in the last shot)
];
export const slotWindow = ([, , , , , , from, to]) => [S0[from], to === 'END' ? Infinity : S0[to]];

/**
 * createBackdropFights(scene, puppets: { qi, lu, chu }, { GY }) -> { draw(s), hide(), near(x, z, s, r), figures(s), slots, problems, ms }.
 * The puppets are full figures of the cast's own builders, armed as the copies are (sword and board); they are never
 * drawn: each is the template of its crowd and the body the kit poses for the bake.
 */
export function createBackdropFights(scene, PUP, { GY = 3, slots = SLOTS, counts = { qi: 12, lu: 8, chu: 18 } } = {}) {
  const t0 = performance.now(), before = new Set(scene.children);
  for (const f of Object.values(PUP)) f.face?.set?.({});
  // the crowds first, while the templates stand at rest
  const crowds = Object.fromEntries(Object.entries(PUP).map(([k, f]) => [k, M.crowdOf(scene, modelCrowd, f, counts[k] ?? 8)]));
  const meshes = scene.children.filter(o => !before.has(o) && o.isInstancedMesh);
  SF.floorMaterials(meshes); for (const m of meshes) { m.userData.surfaceArmy = true; m.castShadow = false; m.frustumCulled = false; }
  const posePuppet = (fig, w, t, q = {}) => IF.poseFigure(fig, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase, run: w.run, y: q.y ?? GY, ...q, stride: (q.stride ?? 1) * (w.stride ?? 0) });
  const play = (fig, p, t, extra) => { const r = A.resolve(fig, { y: GY }, p); posePuppet(fig, r, t, extra ? { ...r.q, ...extra } : r.q); return r; };
  const K = Object.fromEntries(Object.entries(PUP).map(([k, f]) => [k, S.swordKit(f, { hand: 'R', shield: !!f.props.shield })]));
  const problems = [], bakes = {};
  for (const who of ['qi', 'lu']) for (const [name, L] of Object.entries(LOOPS)) {
    const pair = M.createPair(PUP[who], PUP.chu, { name: `${who} loop ${name}`, kits: [K[who], K.chu], t0: 0, to: L.frames * F, start: { a: { x: -L.start, z: 0 }, b: { x: L.start, z: 0 } }, ground: GY, play, seed: name === 'A' ? 21 : 23, drift: 14, script: L.script });
    problems.push(...pair.problems);
    bakes[who + name] = M.bakePair(pair, { from: 0, to: L.frames * F });
  }
  const list = slots.map(sl => { const [x, z, yaw, loop, phase, who] = sl, [from, to] = slotWindow(sl); return { bake: bakes[who + loop], at: [x, z], yaw, phase, a: who, b: 'chu', from, to, y: 0 }; });
  const back = M.createBackdrop({ slots: list, crowds, ground: GY });
  for (const f of Object.values(PUP)) f.visible = false;
  return {
    slots: list, crowds, meshes, problems, ms: performance.now() - t0,
    draw(s) { back.draw(s); for (const m of meshes) m.visible = true; },
    hide() { back.hide(); for (const m of meshes) m.visible = false; },
    figures: s => back.figures(s),
    /** Is (x, z) within r of a slot that is there at s? (the battle's copies give way to it) */
    near(x, z, s, r = 1.9) { for (const sl of list) if (s >= sl.from && s < sl.to && Math.abs(x - sl.at[0]) < r && Math.abs(z - sl.at[1]) < r && Math.hypot(x - sl.at[0], z - sl.at[1]) < r) return true; return false; },
  };
}
