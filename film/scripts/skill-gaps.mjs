// (Run at the render pass, or in the speed process; not in a builder-critic round: film/BUILDER_CRITIC.md section 0.) The critic's skill inventory, drawn from the clip's own story (film/BUILDER_CRITIC.md section 1; the user, 2026-12-12:
// the critics should point out where a scene could use a skill and did not). A static read, no page, about a second:
//   node film/scripts/skill-gaps.mjs <clipNN.js> --story=<STORY.md or ANNOTATED_STORY.md> [--md]
// For every line of the story that names something a skill makes (film/guides/SKILL_CALLS.md), it says which skill row,
// which scene, which call, and whether the clip's code calls that kit anywhere. Then it lists the HAND-MADE SMELLS: code that does
// by hand what a skill does (a lens focus typed in, an arm pose typed in, a fall typed in, a bow posed from the cast's prop).
// "NOT CALLED" is a finding for the critic to confirm on frames (the kit may be called under another name); "called" is only
// a reason to look at the scene's frames beside the test's, never a pass. Exit 0 always: it is the critic's list, not a gate.
import fs from 'node:fs';
import path from 'node:path';

const argv = process.argv.slice(2);
const clipFile = argv.find(a => !a.startsWith('--'));
const flag = k => (argv.find(a => a.startsWith(`--${k}=`)) || '').slice(k.length + 3);
const storyFile = flag('story');
if (!clipFile || !fs.existsSync(clipFile) || !storyFile || !fs.existsSync(storyFile)) { console.error('usage: skill-gaps.mjs <clipNN.js> --story=<STORY.md>'); process.exit(2); }

const strip = s => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/.*$/gm, '$1');
const dir = path.join(path.dirname(clipFile), path.basename(clipFile, '.js'));
const files = [clipFile, ...(fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => f.endsWith('.js')).map(f => path.join(dir, f)) : [])];
const code = files.map(f => strip(fs.readFileSync(f, 'utf8'))).join('\n');

// story phrase -> the skill row (SKILL_CALLS.md), its scene, the call, and how the kit shows in code
const ROWS = [
  { re: /\b(draws?|drew|nocks?|nocked|shoots?|shot|looses?|loosed|fires? an arrow|arrows?)\b.{0,60}\b(bow|arrow)|\bbow(men|man)?\b|\barchers?\b/i, skill: 'ARCHERY', scene: 'S1 (a shot), S3 (a rank and the order), S5 (walking), S2 + CAMERA_SHOTS S13 (the signature shot)', call: '`createArcher`, `archer.shots`, `archer.carry` for a bow carried, `archerShot` for the slow shot', has: /createArcher|archerShot|\.carry\(|cineArchery|cineArcherShot|\barmy\s*:|armyTemplates|cineCrowd/ },
  { re: /\b(falls?|fell|thrown|knocked|tumbles?|slumps?|topples?)\b.{0,50}\b(horse|saddle|mount)|\b(horse|saddle|mount)\w*\b.{0,50}\b(falls?|fell|thrown|knocked)|\bunhors/i, skill: 'HORSE_RIDING', scene: 'S10 (joust), S12; ARMY_RUSH_BATTLE S8, S11 (an arrow from the front: over the croup)', call: '`unseat(horse, rider, path, { at, kind: \'back\' | \'side\' })`, `finishFall`; the user\'s words choose the kind', has: /\bunseat\b/ },
  { re: /\b(rides?|rode|riding|gallops?|galloped|canters?|trots?|horsemen|cavalry|riders?|mounted|charges? on horse)\b/i, skill: 'HORSE_RIDING', scene: 'S1-S5, S9 (a troop), S13-S14', call: '`createRideHorse`, `ridePath`, `createMount` / `seatRider`, `wedge` / `troopKeys`', has: /cineRide|createRideHorse|createMount|ridePath|\barmy\s*:|cineCrowd/ },
  { re: /\b(slips?|slipped|slipping|slides?|skids?|stumbles?|rears?|reared|pulls? up)\b/i, skill: 'HORSE_RIDING', scene: 'S5 (the sliding stop, the rear)', call: '`ridePath` keys with `skids`, `rears`, `stop: true`', has: /\bskids\b|\brears\b|stop\s*:\s*true/ },
  { re: /\b(spears?|lances?|lancers?)\b.{0,60}\b(horse|saddle|rider|riders|cavalry|mounted|rides?|charges?)|\b(horse|saddle|rider|riders|cavalry|mounted|rides?|charges?)\b.{0,60}\b(spears?|lances?)|\blancers?\b/i, skill: 'HORSE_RIDING', scene: 'S15-S17 (a pass), S18-S22 (two champions)', call: '`createSpear`, `rideWithSpear`, `lowerHold`, `throwRider` (cineSpear.js; riders only: a duel on foot is SPEAR_FIGHT)', has: /cineSpear\b|\brideWithSpear\b/ },
  { re: /\b(mounts?|dismounts?|gets? (on|off)|climbs? (on|onto|down))\b.{0,40}\b(horse|saddle)|\bvault/i, skill: 'HORSE_RIDING', scene: 'S1, S2, S13, S14', call: '`getOn` / `getOff` (`{ quick: true }` in a hurry)', has: /\bgetOn\b|\bgetOff\b|\bquickOn\b|\bquickOff\b/ },
  { re: /\b(duels?|parr(y|ies|ied)|clash(es)? (of )?(swords?|blades?)|swords? (clash|ring|meet)|cuts?|slash(es)?|strikes?|stabs?|thrusts?|cut down)\b|\bfights?\b/i, skill: 'SWORD_FIGHT / BODY_ACTING', scene: 'SWORD_FIGHT S2-S10, BODY_ACTING S6, S14-S17', call: '`swordKit`, `blowKeys`, `standCut`, `parryPose`, `goDown`, `collapse(\'back\')`', has: /cineSwordFight|cineSwordDuel|createDuel|swordKit|\bblowKeys\b|\bstandCut\b|cineFight|\bcollapse\(/ },
  { re: /\b(duels?|somersaults?|back[- ]?flips?|flips? (over|back)|vaults? over|(leaps?|jumps?|springs?) over|dives? (aside|away|clear)|rolls? (aside|away|clear|over (a|his|her) shoulder)|thrown back|knocked back|hurled back|blades? lock(ed)?|locks? blades|shoves? (him|her) (off|back))\b/i, skill: 'SWORD_DUEL (cineSwordDuel)', scene: 'S2-S12 (a jump answers a swing: S4; turned over: S2, S8, S10; a roll: S9, S11; a shove, a kick: S5, S6; a hero thrown back by a cut on armour: S12)', call: '`createDuel` -> `duel.fight(tb => tb.cut(n, f, by, plane, { dodge: { kind } }))`, `tb.acro` with `cineAcrobatics`, `tb.knockBack`; checks `auditJumps`, `auditThrows`, `auditSlowLens`', has: /cineSwordDuel|createDuel|cineAcrobatics/ },
  { re: /\b(raises?|lifts?|draws?|unsheathes?|sheathes?|brandish(es)?|levels?)\b.{0,30}\b(sword|blade|spear|axe)|\b(sword|blade)\b.{0,30}\b(raised|up|high)/i, skill: 'BODY_ACTING / SWORD_FIGHT', scene: 'BODY_ACTING S2, S3, S7 (an order, a salute)', call: '`armed`, `grip`, the order as S2/S3', has: /cineSwordFight|\barmed\(|\barmWith\b|swordKit/ },
  { re: /\b(waves?|waved|points?|pointed|beckons?|hands? (it )?over|hands? him|gives? (him|her|it)|takes? (it|the)|drinks?|sips?|wipes?|shades? (his|her) eyes|prays?|cheers?|salutes?|pats?|lays? a hand|reaches? for|picks? up|puts? down|tosses?|catches?)\b/i, skill: 'ARM_ACTING (cineGesture)', scene: 'G1-G21 (`armActingFilm.js`)', call: '`wave`, `point`, `give`, `take`, `drink`, `shade`, `pray`, `cheer`, `handOn`, `pickUp`, `putDown`, `throwOver`', has: /cineGesture|\bG\.(wave|point|give|take|drink|shade|pray|cheer|handOn|pickUp|putDown|throwOver|toss|catchIt|wipe)\b|\bperform\(/ },
  { re: /\b(notices?|spots?|startled|alarm(ed)?|fear|afraid|furious|fury|grief|weeps?|smiles?|grins?|scowls?|frowns?|doubt(s|ful)?|stares?|glares?)\b/i, skill: 'FACIAL_ACTING', scene: 'S1-S8 (13 emotions, listener reactions)', call: '`faceScript` with an emotion per beat, listeners reacting', has: /faceScript|cineFaceAct/ },
  { re: /\b(army|armies|host|column|march(es|ed|ing)?|regiment|ranks?|legion|troops?|soldiers rush|charge[sd]?)\b/i, skill: 'CROWD_SHOTS / ARMY_RUSH_BATTLE', scene: 'CROWD_SHOTS S1-S11 (big view, then five or fewer)', call: '`standing`, `advancing`, `marching`, `flight`, `passAndRise`, `fewSharp`', has: /cineCrowd|cineCrowdShots|\bfewSharp\b|\bmarching\(|\badvancing\(|\bstanding\(/ },
  { re: /\b(spell|magic|lightning|fireball|bolt|blast|explodes?|glow(s|ing)?|staff)\b/i, skill: 'MAGIC_VFX', scene: 'S2-S7', call: 'the MAGIC_VFX scenes\' own calls (`fx.arrows`, the staff, the bolt)', has: /cineMagic|magicVfx|\bfx\.\w+/ },
  { re: /\b(catapults?|trebuchets?|siege engines?|boulders?|bombard(s|ed|ment)?|giants?|trolls?)\b|\b(walls?|towers?|battlements?)\b.{0,40}\b(breaks?|broken|crumbles?|collapses?|falls?|comes? down)\b/i, skill: 'CATAPULT', scene: 'C1-C15 (the host C1, a giant loads C2-C3, a throw C4-C6, C10, masonry breaks C6, C11, C13-C14, a town in fear C7-C9, C12, C15)', call: '`solveThrow`, `createEngineRow`, `breakWall`, `createGiant` / `poseGiant`, `panicRun` / `huddle`', has: /cineCatapult|\bsolveThrow\b|\bbreakWall\b|\bplanThrow\b|\bplanBreak\b/ },
  { re: /\b(punch(es|ed)?|fist ?fights?|bare hands|unarmed|headbutts?|(kicks?|kicked|elbows?|knees?) (him|her|them|it)\b|kicks? (at|up|out)|brawls?|wrestl(es?|ing)|grappl(es?|ing)|clinch|throws? (him|her) (into|down|across)|thrown (into|through|down|across))\b/i, skill: 'BODY_FIGHT', scene: 'S1-S16 (a flurry S2, S10, S15; kicks S4, S5, S13; a throw S8, S16; a clinch S11; a fist through stone S3)', call: '`Take`, `punch`, `shield` + `stop`, `Fighter.kick`, `fly`, `createShocks` (cineBodyFightOpus.js)', has: /cineBodyFight|cineGesture|cineMelee|\bA\.kick\b/ },
  { re: /\b(spears?|polearms?|quarterstaffs?|staves)\b.{0,60}\b(duels?|on foot|twirl(s|ed|ing)?|whirl(s|ed|ing)?|pokes?|pinned|pins)\b|\bspear\b.{0,60}\bsword\b|\bsword\b.{0,60}\bspear\b|\b(duels?|on foot|twirl(s|ed|ing)?|pokes?|pinned|pins)\b.{0,60}\b(spears?|polearms?|quarterstaffs?)\b|\b(smash(es|ed)?|breaks?|splits?) (the|a|his|her) table\b/i, skill: 'SPEAR_FIGHT', scene: 'S1-S18 (taken up and twirled S1, S3; an exchange S4; down a hall S9; a pin S10; a table smashed S12; the shaft cut S16)', call: '`takeOf` + `poseBody` (cineSpearFightOpus.js), `splitSpear` (cineSpearFightOpusKit.js); a duel, or a spearman against a swordsman in close inside an army', has: /cineSpearFightOpus/ },
  { re: /\b(drums?|drumming|beats? the drum)\b/i, skill: 'DRUMMING', scene: 'the drumming test', call: 'the drumming kit', has: /cineDrum|drumming|drum/i },
];

// code that does by hand what a skill does
const SMELLS = [
  { re: /\b(aperture|fStop|f_stop|backgroundBlur|focusDistance|focus)\s*:\s*[\d.]+/, unless: /\bframeFor\b|\bfewSharp\b|\btwoSharp\b|\brackFocus\b|\bframedShot\b/, what: 'a lens focus, blur or f-stop typed in with no `frameFor` / `fewSharp` / `twoSharp` / `rackFocus` anywhere (clip 12\'s finding, B-36)', skill: 'CAMERA_SHOTS 11, 15, 18, 21' },
  { re: /\b(camera|cam)\.(position|lookAt)\b/, unless: /\bframedShot\b|\bfixed\(|\bframeFor\b|\bpushIn\b/, what: 'the camera placed by hand with none of the shots\' lens calls', skill: 'CAMERA_SHOTS frameFor / framedShot / pushIn' },
  { re: /\b(arm[LR]|elbow[LR]?|hand[LR])\s*:\s*\[/, unless: /cineGesture|\bG\.\w+\(|\bperform\(/, what: 'arm or hand pose keys typed in with no cineGesture call (the story must name an arm move; then it comes from `cineGesture`)', skill: 'ARM_ACTING G1-G21; film/README.md guideline 17' },
  { re: /\bprops\??\.bow\b/, unless: /createArcher|\.carry\(|\barmy\s*:|cineCrowd/, what: 'the cast page\'s prop bow used with no archery kit', skill: 'ARCHERY `createArcher` / `archer.carry`' },
  { re: /\bposition\.y\s*[-+]?=.{0,40}(fall|drop|hit)|\bfallY\b|\bfalling\s*=/, unless: /\bunseat\b|\bfallBackward\b|\bfallForward\b|\bgoDown\b|\bcollapse\(|\bfinishFall\b/, what: 'a fall written by hand', skill: 'HORSE_RIDING `unseat`; ARCHERY `fallBackward`; SWORD_FIGHT `goDown`; BODY_ACTING `collapse`' },
  { re: /\b(sunLight|DirectionalLight|setSun|sunIntensity)\b/, unless: /\bcineLook\b|\bnatural\b|\bapplyLight\b|\blookRig\b|createLookRig/, what: 'a light set by hand with no look rig', skill: 'CINEMATIC_LOOK' },
];

const out = [];
const storyLines = fs.readFileSync(storyFile, 'utf8').split('\n');
const seen = new Map();   // row index -> first lines
storyLines.forEach((l, i) => { if (!l.trim() || /^#|^\|?\s*-+/.test(l.trim())) return; ROWS.forEach((r, k) => { if (r.re.test(l)) { if (!seen.has(k)) seen.set(k, []); seen.get(k).push([i + 1, l.trim().slice(0, 110)]); } }); });

console.log(`skill-gaps: ${path.basename(clipFile)} against ${path.basename(storyFile)} (${files.length} code files)\n`);
console.log('| The story says (first lines) | Skill row and scene | The call | The clip\'s code |\n| --- | --- | --- | --- |');
let notCalled = 0;
for (const [k, lines] of [...seen.entries()].sort((a, b) => a[0] - b[0])) {
  const r = ROWS[k], called = r.has.test(code);
  if (!called) notCalled++;
  console.log(`| ${lines.slice(0, 2).map(([n, t]) => `L${n}: ${t.replace(/\|/g, '/')}`).join('<br>')}${lines.length > 2 ? ` (+${lines.length - 2} more)` : ''} | **${r.skill}** ${r.scene} | ${r.call} | ${called ? 'a kit call is there: still open its frames beside the test\'s' : '**NOT CALLED: a finding to confirm on frames**'} |`);
}
console.log('\nHand-made smells (code that does by hand what a skill does):');
let smells = 0;
for (const s of SMELLS) { const m = code.match(s.re); if (m && !s.unless.test(code)) { smells++; console.log(`  SMELL  ${s.what}: \`${m[0].slice(0, 50)}\` -> ${s.skill}`); } }
if (!smells) console.log('  none found by these patterns (the patterns are crude: the critic still reads the shots)');
console.log(`\n${seen.size} story verb group(s) match a skill; ${notCalled} with no kit call; ${smells} hand-made smell(s). Put each "NOT CALLED" and each smell in the review's skill findings, with the scene's number and the call (film/guides/SKILL_CALLS.md).`);
