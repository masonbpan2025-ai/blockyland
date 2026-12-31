// Did the clip use the skills it needs? (film/guides/SKILL_CALLS.md; the user, 2026-12-12: clip 14's archers did not hold
// their bows the way the archery skill holds them; clip 13's fall was not the skill's; clip 12's cavalry held no weapons.)
// A static read of the clip's source and its plan: no page, about a second. Usage:
//   node film/scripts/check-film-skills.mjs <path/to/clipNN.js> [--plan=<ANNOTATED_STORY.md>] [--allow=bow,horse,sword,acrobatics]
//
//  1. THE PLAN. With --plan, its first table must have a "Skill" column and every row an entry that names a scene
//     (`ARCHERY S1 ...`, `HORSE_RIDING S10 ...`) or says `none: <why>`. A row with an empty cell fails.
//  2. THE CODE. In clipNN.js and the files in clipNN/ (timeline, sets, sound), comments left out:
//       bows     the page shows bows, quivers or archers  -> cineArchery's `createArcher` / `archerShot` / `.carry(` must be there
//       horses   the page shows horses, riders or cavalry -> cineRide's `createRideHorse` / `createMount` / `ridePath` must be there
//       swords   the page shows swords, duels or parries  -> cineSwordFight's `swordKit` / `armed(` (or the cast's own `armWith`, which
//                keeps the cast's sword in the hand) must be there; a duel written as one table is cineSwordDuel's `createDuel`
//       acrobatics  the page names a somersault, a flip, a dive-roll, a body knocked or thrown back -> cineAcrobatics (`flip`,
//                `barrel`, `roll`, `backbend`) or cineSwordDuel (`createDuel`: its rows' dodges, `acro`, `knockBack`) must be there;
//                a kick's or a bash's throw by cineSwordFight's `throwDown` counts too
//     and for a bow or a sword held by a figure that no kit poses: the cast page's prop bow (`props.bow`) used with no `createArcher`.
//  --allow=bow (comma list) excuses a rule, and says so in the output; put the reason in the plan and BUILD.md.
// Exit 0 clean, 1 with findings.
import fs from 'node:fs';
import path from 'node:path';

const argv = process.argv.slice(2);
const clipFile = argv.find(a => !a.startsWith('--'));
const flag = k => (argv.find(a => a.startsWith(`--${k}=`)) || '').slice(k.length + 3);
if (!clipFile || !fs.existsSync(clipFile)) { console.error('usage: check-film-skills.mjs <clipNN.js> [--plan=<ANNOTATED_STORY.md>] [--allow=bow,horse,sword]'); process.exit(2); }
const allow = new Set(flag('allow').split(',').filter(Boolean));
const findings = [];

// ---- 1. the plan
const planFile = flag('plan');
if (planFile) {
  if (!fs.existsSync(planFile)) findings.push(`plan: ${planFile} does not exist`);
  else {
    // the first table that has a "Skill" column, as one block of consecutive '|' lines
    const lines = fs.readFileSync(planFile, 'utf8').split('\n');
    const cells = l => l.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim());
    const head = lines.findIndex(l => l.trim().startsWith('|') && /skill/i.test(l));
    if (head < 0) findings.push('plan: no table has a "Skill" column (film/guides/SKILL_CALLS.md, rule 1)');
    else {
      const col = cells(lines[head]).findIndex(c => /skill/i.test(c));
      for (let i = head + 1; i < lines.length && lines[i].trim().startsWith('|'); i++) {
        const c = cells(lines[i]);
        if (c.every(x => /^:?-{2,}:?$/.test(x))) continue;
        const cell = c[col] || '';
        if (!cell) findings.push(`plan: row "${(c[0] || '').slice(0, 40)}" has no skill entry`);
        else if (!/[A-Z_]+\*{0,2}\s+\*{0,2}S\d+|\bnone:\s*\S/.test(cell)) findings.push(`plan: row "${(c[0] || '').slice(0, 40)}": "${cell.slice(0, 50)}" names no scene (GUIDE S<n>) and does not say "none: <why>"`);
      }
    }
  }
}

// ---- 2. the code
const strip = s => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/.*$/gm, '$1');
const dir = path.join(path.dirname(clipFile), path.basename(clipFile, '.js'));
const files = [clipFile, ...(fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => f.endsWith('.js')).map(f => path.join(dir, f)) : [])];
const page = strip(fs.readFileSync(clipFile, 'utf8'));
const shown = page.replace(/'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`/g, "''");   // (what the code NAMES, not the words in its strings: a prop key list, a line of dialogue)
const all = files.map(f => strip(fs.readFileSync(f, 'utf8'))).join('\n');

const RULES = [
  { id: 'bow', shows: /\bbows?\b(?!\s*:)|\bquiver\b|\barchers?\b|\bluArcher/i, has: /createArcher|archerShot|\.carry\(|cineArchery|cineArcherShot/, crowd: /\barmy\s*:|armyTemplates|createArmy|cineCrowd/, what: 'bows or archers', kit: 'cineArchery.js: `createArcher(fig, { hand })`, `archer.shots`, `archer.carry(poseKeys)` (a bow carried), or cineArcherShot.js `archerShot`', scene: 'ARCHERY S1, S3, S5; guide 3 "The bow carried"' },
  { id: 'horse', shows: /\bhorses?\b|\brider\b|\bcavalry\b|\bmount(ed)?\b/i, has: /cineRide|createRideHorse|createMount|ridePath/, crowd: /\barmy\s*:|armyTemplates|createArmy|cineCrowd/, what: 'horses or riders', kit: 'cineRide.js: `createRideHorse`, `ridePath`, `createMount` / `seatRider`, and `unseat` for a fall', scene: 'HORSE_RIDING S1-S14; ARMY_RUSH_BATTLE S11 (shot off over the croup)' },
  { id: 'sword', shows: /\bswords?\b|\bduel\b|\bparr(y|ies)\b|\bblades?\b/i, has: /cineSwordFight|cineSwordDuel|createDuel|swordKit|\barmed\(|\barmWith\b|cineFight/, what: 'swords', kit: 'cineSwordFight.js: `swordKit`, `armed`, `blowKeys` (or the cast sword kept by `armWith`); a duel between two people the story cares about as one table: cineSwordDuel.js `createDuel` -> `duel.fight(tb => tb.cut(...))`', scene: 'SWORD_FIGHT S2-S10; SWORD_DUEL S1-S13; BODY_ACTING S2' },
  { id: 'acrobatics', shows: /somersault|back_?flip|front_?flip|barrel_?roll|dive_?roll|knock_?back|thrown_?back|cartwheel/i, has: /cineAcrobatics|cineSwordDuel|createDuel|\bknockBack\(|\bthrowDown\b|cineFight/, what: 'a body that turns over or is thrown back (a somersault, a flip, a dive-roll, a knock-back)', kit: 'cineAcrobatics.js: `flip`, `barrel`, `roll`, `backbend` between a take-off and a landing; or the rows of a duel, cineSwordDuel.js: `cut(..., { dodge: { kind: \'backflip\' | \'diveAway\' | \'diveRoll\' | \'over\' | \'vault\' } })`, `acro`, `knockBack` (a hero cut on his armour, thrown back); check with `auditJumps` / `auditThrows`', scene: 'SWORD_DUEL S2, S5, S6, S8-S12' },
];
const notes = [];
for (const r of RULES) {
  const mentions = (shown.match(new RegExp(r.shows.source, 'gi')) || []).length;
  if (!mentions) continue;
  if (r.has.test(all)) { notes.push(`${r.id}: ${mentions} mention(s) in the page, the kit is called`); continue; }
  if (r.crowd && r.crowd.test(all)) { notes.push(`${r.id}: ${mentions} mention(s), posed by the crowd kit (cineCrowd armies), not the single-figure kit: run check-film-${r.id === 'bow' ? 'archery' : 'horses'}.mjs on the bundle, and look at the front rank close up`); continue; }
  if (allow.has(r.id)) { notes.push(`${r.id}: ${mentions} mention(s), NO kit call, excused by --allow (say why in the plan and BUILD.md)`); continue; }
  findings.push(`code: the page shows ${r.what} (${mentions} mention${mentions > 1 ? 's' : ''}) but no kit call is in the clip's files. Use ${r.kit}; scene: ${r.scene}`);
}
if (!allow.has('bow') && /props\??\.bow\b/.test(page) && !/createArcher|\.carry\(|\barmy\s*:|armyTemplates|createArmy|cineCrowd/.test(all)) findings.push('code: the cast page\'s prop bow (`props.bow`) is used with no `createArcher` / `archer.carry`: a bow is posed by the archery kit');

console.log(`check-film-skills: ${path.basename(clipFile)} (${files.length} file${files.length > 1 ? 's' : ''}${planFile ? ', plan ' + path.basename(planFile) : ', no plan given'})`);
for (const n of notes) console.log('  ok  ' + n);
if (!findings.length) { console.log('clean: every skill the clip shows is called, and every plan row names its scene'); process.exit(0); }
for (const f of findings) console.log('  FINDING  ' + f);
console.log(`${findings.length} finding(s): film/guides/SKILL_CALLS.md says which call and which scene`);
process.exit(1);
