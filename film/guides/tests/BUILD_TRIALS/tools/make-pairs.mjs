// BUILD_TRIALS: the parity pairs of an arm's reel (film/scripts/parity-sheets.mjs's pairs.json): each reel shot's frames
// on the top row, its model scene's frames (outputs/references/skill-tests/<SKILL>/frames30) on the bottom row, at the same
// moments of the action. The model windows are the Fable build's (outputs/skill-tests/army-rush-battle/annotated/build/tools/
// make-pairs.mjs), the plan's sections 3 and 4, unless film/guides/tests/BUILD_TRIALS/pairs.json is there (the hardened plan's, which
// RUBRIC.md's parity sheets describe: it wins, `<arm>` replaced): a shot with `at` (seconds into the shot) pairs each with `ref` (the model's
// second); one without gets four frames spread evenly over both.
//   node film/guides/tests/BUILD_TRIALS/tools/make-pairs.mjs <arm>   -> outputs/build-trials/<arm>/parity/pairs.json
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { REEL } from '../../../../../src/cinema/skillTests/trials/harness/reel.js';

const arm = process.argv[2]; if (!arm) { console.error('usage: make-pairs.mjs <arm>'); process.exit(2); }
export const MODELS = {
  R01: ['CROWD_SHOTS', 10.1, 12.83, "CROWD S4's lens over a host standing (S1's rules)"],
  R02: ['BODY_ACTING', 9.07, 11.8, 'BODY S3: the levelled order held, four answers on four frames (CROWD S3)', { at: [.2, .62, 1.1, 1.75], ref: [9.3, 9.9, 10.6, 11.5] }],
  R03: ['ARCHERY', 13.53, 14.93, 'ARCHERY S3 `order`: the arm down, the arrows out 0.2 to 0.5 s after, in a ripple', { at: [.3, .63, .83, 1.2], ref: [13.6, 13.9, 14.2, 14.7] }],
  R04: ['ARCHERY', 15.63, 17.43, 'ARCHERY S4 `rain`: low and oblique to men under boards, shafts into the boards and the ground', { at: [.25, .6, .9, 1.5], ref: [15.8, 16.2, 16.6, 17.3] }],
  R05: ['HORSE_RIDING', 53.13, 53.93, 'HORSE S10 `pass6`: the blade ridden into the board', { at: [.07, .233, .3, .5], ref: [53.3, 53.53, 53.6, 53.85] }],
  R06: ['HORSE_RIDING', 53.93, 56.33, 'HORSE S10 `fall6`, `on6`: back over the croup; his horse runs on'],
  R07: ['HORSE_RIDING', 46.33, 47.53, 'HORSE S9 `ahead4`: low, ahead of the front rank, backing away slower than it comes'],
  R08: ['SWORD_FIGHT', 6.4, 6.9, 'SWORD S3 `clashA`: a diagonal on an upright parry (6.667 s)', { at: [.1, .3, .4, .5], ref: [6.43, 6.6, 6.667, 6.8] }],
  R09: ['SWORD_FIGHT', 11.3, 11.95, 'SWORD S6 `block`: his cut laid across the board (11.667 s); CAMERA S18 `board3`'],
  R10: ['SWORD_FIGHT', 22.27, 23.45, 'SWORD S10 `cut5`, `slow5`: the cut across the chest, then 15 frames at a fifth; he goes down where he stands'],
  R11: ['HORSE_RIDING', 64.33, 65.73, "HORSE S12 `cut5`: past the rider's sword shoulder at the struck man's face; he drops where he stands", { at: [.2, .5, .567, 1.1], ref: [64.6, 65.0, 65.1, 65.6] }],
  R12: ['CAMERA_SHOTS', 26.63, 28.63, "CAMERA S14: a tilted close shot that pushes in (CROWD S3's five)"],
};
const frameName = t => { const i = Math.round(t * 30), tt = +(i / 30).toFixed(4); return `t${String(Math.round(tt * 1000)).padStart(6, '0')}.jpg`; };
const film = `outputs/build-trials/${arm}/frames/frames30`, out = `outputs/build-trials/${arm}/parity`;
const HARD = path.join(path.resolve(import.meta.dirname, '..'), 'pairs.json');   // (BENCH_ANNOTATED.md's hardened pairs, matching RUBRIC.md: used when it is there)
const pairs = existsSync(HARD) ? JSON.parse(readFileSync(HARD, 'utf8').split('<arm>').join(arm)) : REEL.map(r => { const [skill, a, b, note, o] = MODELS[r.id], ref = `outputs/references/skill-tests/${skill}/frames30`;
  const ks = [.1, .37, .63, .9], fAt = o?.at ?? ks.map(k => k * r.len), rAt = o?.ref ?? ks.map(k => a + k * (b - a));
  return { shot: `${r.id} ${r.plan.join('+')}`, model: `${skill} ${a}-${b} s`, film: fAt.map(s => `${film}/${frameName(r.at + Math.min(s, r.len - 1 / 30))}`), ref: rAt.map(s => `${ref}/${frameName(s)}`), note }; });
mkdirSync(out, { recursive: true }); writeFileSync(path.join(out, 'pairs.json'), JSON.stringify(pairs, null, 1));
console.log(`make-pairs: ${pairs.length} pairs (${existsSync(HARD) ? 'film/guides/tests/BUILD_TRIALS/pairs.json' : 'the built-in model windows'}) -> ${out}/pairs.json`);
