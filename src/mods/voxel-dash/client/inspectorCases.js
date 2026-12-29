// The Dash Inspector's cases (voxel-dash-inspector.html): losing, attempts and Escape, on the game's own levels, at real
// spikes and squares found in them. `check` runs one on a game of its own; `show` puts the page's running game there.
import { LEVELS, COURSES, COURSE_META } from '../levels.js';
import { createGame, RESTART_SECONDS } from '../server/game.js';
import { createSimulation } from '../server/simulation.js';
import { attemptLabel, keyAction } from './keys.js';
import { explosionPuffs, explosionFlash } from './explosion.js';

const STEP = 1 / 60;
const verdict = (checks) => ({ ok: checks.every(([ok]) => ok), detail: checks.map(([ok, text]) => `${ok ? '✓' : '✗'} ${text}`).join('\n') });
const cube = (x, y = 0, more = {}) => ({ x, y, mode: 'cube', grounded: y === 0, ...more });

/** Run from a place in a level until the run ends or `seconds` are over. */
function runFrom(level, saved, { jump = false, seconds = 1.2 } = {}) {
  const run = createSimulation(COURSES[level], COURSE_META[level], saved);
  run.jump(jump);
  let peak = saved.y;
  for (let t = 0; t < seconds && run.snapshot().phase === 'play'; t += STEP) { run.advance(STEP); peak = Math.max(peak, run.snapshot().y); }
  return { ...run.snapshot(), peak };
}
const objectOf = (level, index) => COURSES[level].find((o) => o.sourceIndex === index);

/** The first place, over all levels, where `test(level, object)` gives a start that ends as wanted. */
function find(type, test) {
  for (let level = 0; level < LEVELS.length; level++) for (const o of COURSES[level]) {
    if (o.type !== type || o.x < 400) continue;
    const found = test(level, o);
    if (found) return { level, object: o, ...found };
  }
  throw new Error(`no ${type} like that in any level`);
}
const lazy = (make) => { let value; return () => (value ??= make()); };
export const PLACES = {
  spike: lazy(() => find('spike', (level, o) => { const saved = cube(o.cx - 170); return runFrom(level, saved).deathBy === o.sourceIndex ? { saved } : null; })),
  // A square in front, on the ground: run into its side.
  front: lazy(() => find('block', (level, o) => { if (o.y > 1) return null; const saved = cube(o.x - 170); const r = runFrom(level, saved); return r.deathBy === o.sourceIndex && r.y < o.y + o.h - 5 ? { saved } : null; })),
  // A square overhead: jump up into its underside.
  above: lazy(() => find('block', (level, o) => {
    if (o.y < 50 || o.y > 85) return null;
    for (const back of [60, 40, 20, 0]) { const saved = cube(o.x - back); const r = runFrom(level, saved, { jump: true, seconds: 0.5 }); if (r.deathBy === o.sourceIndex && r.y + 15 < o.y && r.x + 15 > o.x) return { saved, jump: true }; }
    return null;
  })),
  // The same kind of square from above: land on it and run on.
  top: lazy(() => find('block', (level, o) => { if (o.w < 25) return null; const saved = cube(o.x - 25, o.y + o.h + 45, { grounded: false }); const r = runFrom(level, saved, { seconds: 0.2 }); return r.phase === 'play' && r.grounded && Math.abs(r.y - (o.y + o.h)) < 0.01 ? { saved } : null; })),
};

const button = (g, id) => g.input(0, { type: 'button', id });
/** Start the level of a place and be there. */
function goTo(g, { level, saved, jump = false }) {
  button(g, 'menu'); g.input(0, { type: 'select', level }); button(g, 'start'); g.place(saved);
  if (jump) g.input(0, { type: 'jump', down: true });
}
const run = (g, seconds) => { for (let t = 0; t < seconds - 1e-9; t += STEP) g.update(STEP); };
function until(g, phase, seconds = 3) { let t = 0; while (g.snapshot().phase !== phase && t < seconds) { g.update(STEP); t += STEP; } return t; }

/** Lose at a place: what the run hit, the blast, and the restart. */
function losing(place, what) {
  const g = createGame(), at = place();
  goTo(g, at);
  until(g, 'dead');
  const lost = g.snapshot(), puffs = [];
  let blast = 0;
  while (g.snapshot().phase === 'dead' && blast < 3) { puffs.push(explosionPuffs(g.snapshot().lostFor).length); g.update(STEP); blast += STEP; }
  const again = g.snapshot();
  return verdict([[lost.phase === 'dead' && lost.deathBy === at.object.sourceIndex, `${LEVELS[at.level].name}: ${what} ends the run`],
    [Math.max(...puffs) > 12 && explosionFlash(0) === 1, `the player blows up: a flash and ${Math.max(...puffs)} puffs at once`],
    [Math.abs(blast - RESTART_SECONDS) < 0.05 && again.phase === 'play' && again.x < 10, `after ${blast.toFixed(2)} s the level starts again from its beginning`],
    [again.attempt === 2, `as ${attemptLabel(again.attempt)}`]]);
}

export function dashCases() {
  return [
    { id: 'lose-spike', title: 'Hitting a spike: the player explodes and the level restarts', rule: 'A spike ends the run: the player blows up like a creeper, and the level starts again by itself.',
      show: (g) => goTo(g, PLACES.spike()), check: () => losing(PLACES.spike, 'running into a spike') },
    { id: 'lose-front', title: 'Hitting a square in front: the same', rule: 'Running into the side of a square ends the run in the same way.',
      show: (g) => goTo(g, PLACES.front()), check: () => losing(PLACES.front, 'running into the side of a square') },
    { id: 'lose-above', title: 'Hitting a square above: the same', rule: 'Jumping up into a square overhead ends the run in the same way.',
      show: (g) => goTo(g, PLACES.above()), check: () => losing(PLACES.above, 'jumping into the underside of a square') },
    { id: 'land-top', title: 'Landing on top of a square is safe', rule: 'A square is only deadly from the front or from below: on top of it the run goes on.',
      show: (g) => goTo(g, PLACES.top()), check() {
        const g = createGame(), at = PLACES.top(); goTo(g, at); run(g, 0.2); const s = g.snapshot();
        return verdict([[s.phase === 'play' && s.grounded && s.y > 0, `${LEVELS[at.level].name}: standing on it, ${Math.round(s.y / 30)} block${Math.round(s.y / 30) === 1 ? '' : 's'} up, the run goes on`], [s.attempt === 1, `still ${attemptLabel(s.attempt)}`]]);
      } },
    { id: 'attempts', title: 'Attempts count up by one with every loss', rule: 'The first attempt is "Attempt 1"; after every loss the next number is shown: "Attempt 66", never "Attempt 65+1".',
      show: (g) => goTo(g, PLACES.spike()), check() {
        const g = createGame(), names = []; button(g, 'start'); names.push(attemptLabel(g.snapshot().attempt));
        const spike = PLACES.spike(); g.input(0, { type: 'button', id: 'menu' }); g.input(0, { type: 'select', level: spike.level }); button(g, 'start');
        for (let n = 1; n < 66; n++) { g.place(spike.saved); until(g, 'dead'); run(g, RESTART_SECONDS + STEP); names.push(attemptLabel(g.snapshot().attempt)); }
        const right = names.every((name, i) => name === `Attempt ${i + 1}`);
        button(g, 'menu'); button(g, 'start');
        return verdict([[names[0] === 'Attempt 1', 'the first run: Attempt 1'], [right && names.length === 66, `after 65 losses: ${names.at(-1)}, one up each time`], [g.snapshot().attempt === 1, 'the level chosen anew: Attempt 1 again']]);
      } },
    { id: 'escape', title: 'Esc returns to the main screen', rule: 'Escape leaves the run for the main screen with the levels, at any moment; pressed there, it leaves for the game\'s own title screen.',
      show: (g) => { goTo(g, PLACES.top()); setTimeout(() => button(g, keyAction('Escape', g.snapshot().phase)), 900); }, check() {
        const from = (prepare) => { const g = createGame(); goTo(g, PLACES.spike()); prepare(g); const phase = g.snapshot().phase; button(g, keyAction('Escape', phase)); run(g, 2); return [phase, g.snapshot().phase]; };
        const cases = [from(() => {}), from((g) => button(g, 'pause')), from((g) => until(g, 'dead'))];
        return verdict([...cases.map(([phase, after]) => [after === 'menu', `Esc while ${{ play: 'running', paused: 'paused', dead: 'blowing up' }[phase]}: the main screen, and it stays there`]), [new Set(cases.map((c) => c[0])).size === 3, 'all three tried'], [keyAction('Escape', 'menu') === 'exit', 'Esc on the main screen: out to the title screen']]);
      } },
  ];
}
