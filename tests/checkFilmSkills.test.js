// film/scripts/check-film-skills.mjs on small clips written here: does a clip that shows a thing a skill makes call
// that skill's kit? The cases are the ones added with the sword-duel test (the user, 2026-12-21: "make the new skill as
// usable so that we can leverage and use the new skill properly in future videos"): a duel written as a cineSwordDuel
// table counts as the sword kit, and a body that turns over or is thrown back must come from cineAcrobatics or from the
// duel table, not from pose keys typed in a clip.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'film', 'scripts', 'check-film-skills.mjs');
const dir = mkdtempSync(path.join(tmpdir(), 'film-skills-'));
test.after(() => rmSync(dir, { recursive: true, force: true }));

let n = 0;
/** Runs the check on a clip whose page is `page` and whose folder holds `parts` ({ name: source }). */
function check(page, { parts = {}, args = [] } = {}) {
  const name = `clip${String(++n).padStart(2, '0')}`, file = path.join(dir, `${name}.js`);
  writeFileSync(file, page);
  if (Object.keys(parts).length) { mkdirSync(path.join(dir, name)); for (const [k, src] of Object.entries(parts)) writeFileSync(path.join(dir, name, k), src); }
  const r = spawnSync(process.execPath, [SCRIPT, file, ...args], { encoding: 'utf8' });
  return { code: r.status, out: r.stdout + r.stderr };
}

test('a duel written as a cineSwordDuel table is the sword kit', () => {
  const r = check(`import { createDuel } from '../cineSwordDuel.js';\nconst duel = createDuel({ A: { fig: hero, hand: 'R' }, B: { fig: rival, hand: 'L' } }, { pose });\nconst swords = [hero.props.weapon, rival.props.weapon];\n`);
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /sword: \d+ mention\(s\) in the page, the kit is called/);
});

test('swords shown with no kit at all are still a finding, and it names both sword tests', () => {
  const r = check(`const sword = makeBox();\nhero.handR.add(sword);\nsword.rotation.x = Math.sin(t * 9);\n`);
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /FINDING .*swords/);
  assert.match(r.out, /SWORD_FIGHT S2-S10; SWORD_DUEL S1-S13/);
  assert.match(r.out, /cineSwordDuel\.js `createDuel`/);
});

test('a somersault keyed by hand is a finding that names cineAcrobatics and the duel scenes', () => {
  const r = check(`const somersault = t => ({ lean: t * 6.28, hips: [0, Math.sin(t * 3.14), 0] });\npose(hero, somersault(u));\n`);
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /FINDING .*a body that turns over or is thrown back/);
  assert.match(r.out, /cineAcrobatics\.js: `flip`, `barrel`, `roll`, `backbend`/);
  assert.match(r.out, /SWORD_DUEL S2, S5, S6, S8-S12/);
});

test('the same clip passes once the move comes from cineAcrobatics, in the page or in a file of its folder', () => {
  const page = `const somersault = AC.flip({ air: 12, from, to, q0 });\n`;
  assert.equal(check(`import * as AC from '../cineAcrobatics.js';\n${page}`).code, 0);
  assert.equal(check(`import { moves } from './clip/moves.js';\nconst backflip = moves.over;\n`, { parts: { 'moves.js': `import * as AC from '../../cineAcrobatics.js';\nexport const moves = { over: AC.flip({}) };\n` } }).code, 0);
});

test('a body thrown back: by hand it is a finding; by the duel table, or a kick thrown by throwDown, it is not', () => {
  assert.equal(check(`const knockBackX = lerp(0, 4, u);\nvillain.position.x += knockBackX;\n`).code, 1);
  assert.equal(check(`const thrown_back = true;\nvillain.position.z -= 3;\n`).code, 1);
  assert.equal(check(`const duel = createDuel(two, opts);\nconst fight = duel.fight(tb => { tb.knockBack('T', 614, { line }); });\n`).code, 0);
  assert.equal(check(`const knockback = S.throwDown(villain, kick, { far: 2.6 });\n`).code, 0);
});

test('--allow=acrobatics excuses the rule and says so', () => {
  const r = check(`const diveRoll = t => ({ lean: 1.2 * t });\n`, { args: ['--allow=acrobatics'] });
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /acrobatics: 1 mention\(s\), NO kit call, excused by --allow/);
});

test('words in a line of dialogue, a caption or a comment are not what the code shows', () => {
  const r = check(`// she turns a somersault over his blade\nconst line = 'He was knocked back by the blow, a backflip away';\nsay(line);\n`);
  assert.equal(r.code, 0, r.out);
  assert.doesNotMatch(r.out, /acrobatics/);
});
