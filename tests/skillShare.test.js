// film/scripts/skill-share.mjs: reading a clip plan's shot marks in the forms episode 2's plans used on 2026-12-14/15
// (a Mark or Kind column, "copy: DRUMMING S14", "copy (as round 05: ...)", "invented (lens)", "as before", no mark
// column at all), and finding a named test scene in the scene menu. The expected values are what a reader of those plans
// takes them to say (SKILL_CALLS.md rule 0's canonical form: copy of <TEST> <S-id> | lens of ... | crowd | invented: why),
// not numbers read off the parser.
import test from 'node:test';
import assert from 'node:assert/strict';
import { sceneRefs, classifyMark, shotTokens, resolvePlan, orderSections, parseSections, menuRows, reasonGroup, sceneSpan, oppsRows, auditRows, sameScene }
  from '../film/scripts/skill-share.mjs';

const keys = { struck4: ['HORSE_RIDING'], down4: ['HORSE_RIDING'], first7: ['HORSE_RIDING'], clash7: ['HORSE_RIDING'], ahead4: ['HORSE_RIDING'],
  chaseOver: ['CROWD_SHOTS'], plan: ['HAMMER_ANVIL', 'ARMY_RUSH_BATTLE'], watch: ['CAMERA_SHOTS'], rear: ['HORSE_RIDING', 'ARMY_RUSH_BATTLE'] };
const ids = refs => refs.map(r => [r.test, r.ids.join('/'), r.key].filter(Boolean).join(' '));

test('scene names: full and short test names, id lists and ranges, keys, bare G-ids and bare keys', () => {
  assert.deepEqual(ids(sceneRefs('copy of DRUMMING S14 (`drummingMoves.js` 112)', keys)), ['DRUMMING S14']);
  assert.deepEqual(ids(sceneRefs('copy: ARMY_RUSH S21/S22', keys)), ['ARMY_RUSH_BATTLE S21/S22']);
  assert.deepEqual(ids(sceneRefs('ARMY_RUSH S9-S10, S21', keys)), ['ARMY_RUSH_BATTLE S9/S10/S21']);
  assert.deepEqual(ids(sceneRefs('FACIAL_ACTING S3a-S3e (over the shoulder)', keys)), ['FACIAL_ACTING S3a/S3b/S3c/S3d/S3e']);
  assert.deepEqual(ids(sceneRefs('copy of ARM_ACTING G6/G7/G4', keys)), ['ARM_ACTING G6/G7/G4']);
  assert.deepEqual(ids(sceneRefs('G6 `pickUp` + G7 `putDown`', keys)), ['ARM_ACTING G6', 'ARM_ACTING G7']);
  assert.deepEqual(ids(sceneRefs('copy of HORSE_RIDING V `ahead4` (`horseRidingMoves.js` 530)', keys)), ['HORSE_RIDING V ahead4']);
  assert.deepEqual(ids(sceneRefs('copy (as round 05: Hammer and Anvil S01 `plan`)', keys)), ['HAMMER_ANVIL S1 plan']);
  assert.deepEqual(ids(sceneRefs("BODY VI's lift lens + SWORD IV overhead", keys)), ['BODY_ACTING VI', 'SWORD_FIGHT IV']);
  assert.deepEqual(ids(sceneRefs('copy of SWORD_DUEL S12 (`swordDuelMoves.js` 167), then SWORD S10', keys)), ['SWORD_DUEL S12', 'SWORD_FIGHT S10']); // (the sword-fight skill's second test: the longer name wins)
  assert.deepEqual(ids(sceneRefs('CROWD S10 -> S11 -> S12 `marchCrane`', keys)), ['CROWD_SHOTS S10/S11/S12']);
  assert.deepEqual(ids(sceneRefs('CAMERA `watch` rack', keys)), ['CAMERA_SHOTS watch']);
  // a bare key counts only when no test is named, and only when one test has it
  assert.deepEqual(ids(sceneRefs('copy: `struck4`, on his open side', keys)), ['HORSE_RIDING struck4']);
  assert.deepEqual(ids(sceneRefs('first7, clash7, struck4 (horseRidingMoves.js:546, 547, 527)', keys)), ['HORSE_RIDING first7', 'HORSE_RIDING clash7', 'HORSE_RIDING struck4']);
  assert.deepEqual(ids(sceneRefs('the horse `rear`s at the oak', keys)), []);
  // a function name after an id is not a scene key; short names only in capitals; prose is not a scene
  assert.deepEqual(ids(sceneRefs('DRUMMING S11 `pushIn` on the drums', keys)), ['DRUMMING S11']);
  assert.deepEqual(ids(sceneRefs('his arm comes up; the body acts; a sword in hand', keys)), []);
  assert.deepEqual(ids(sceneRefs('FACIAL S5, a dolly at chest height', keys)), ['FACIAL_ACTING S5']);
});

test('marks: the canonical form and the looser forms of the day', () => {
  const k = t => { const c = classifyMark(t, keys); return [c.kind, c.inherit, ids(c.refs).join(' + ')]; };
  assert.deepEqual(k('copy of HORSE_RIDING S8 `struck4`'), ['copy', false, 'HORSE_RIDING S8 struck4']);
  assert.deepEqual(k('lens of CAMERA_SHOTS S14'), ['lens', false, 'CAMERA_SHOTS S14']);
  assert.deepEqual(k('crowd: CROWD_SHOTS S4 `turningWide`'), ['crowd', false, 'CROWD_SHOTS S4']);
  assert.deepEqual(k('invented: round 01\'s lens (OPPS row 4 not taken)').slice(0, 2), ['invented', false]);
  assert.equal(classifyMark("invented (the user's window)").reason, "the user's window");
  assert.equal(classifyMark('invented: round 01\'s lens (OPPS row 4 not taken)').reason, "round 01's lens (OPPS row 4 not taken)");
  assert.deepEqual(k('copy (as round 01)'), ['copy', true, '']);
  assert.deepEqual(k('as Round skills-fix'), [null, true, '']);
  assert.deepEqual(k('kept'), [null, true, '']);
  assert.deepEqual(k('lens only (`cameraShotsFilm.js:379` close-up)')[0], 'lens');
  // no mark word: a named scene is a copy, a bare framing a lens, the clip's own lens invented
  assert.equal(classifyMark('HORSE_RIDING S5 `stop` (`:514`): low').kind, 'copy');
  assert.equal(classifyMark('HORSE_RIDING S5 `stop`').guessed, true);
  assert.equal(classifyMark('close-up, rig lens').kind, 'lens');
  assert.equal(classifyMark("the clip's own fixed lens (as B-21)").kind, 'invented');
});

test('shot cells: names, lists and ranges in the clip order', () => {
  const names = ['wide', 'buckle', 'wince', 'sweep', 'slam', 'hl1', 'hl2', 'res', 'unc', 'chg', 'thun', 'pick', 'pickD'];
  assert.deepEqual(shotTokens('`wide` ... `sweep`', names), ['wide', 'buckle', 'wince', 'sweep']);
  assert.deepEqual(shotTokens('res to thun', names), ['res', 'unc', 'chg', 'thun']);
  assert.deepEqual(shotTokens('`pick`, `pickD`', names), ['pick', 'pickD']);
  assert.deepEqual(shotTokens('`slam` (new)', names), ['slam']);
  assert.deepEqual(shotTokens('the two of them', names), []);
});

test('rounds: oldest first by date, B-note and round number; newest-first files read the right way round', () => {
  const md = '# Clip\n\n## Round B-28 (2026-12-14): new\n\n## Round B-23 (2026-12-14): middle\n\n## Round skills-fix (2026-12-14, B-21): old\n';
  assert.deepEqual(orderSections(parseSections(md)).map(s => s.title.split(' ')[1] ?? s.title), ['Clip', 'skills-fix', 'B-23', 'B-28']);
  const md2 = '# Clip\n\n## Round 04 (2026-12-13 20:15)\n\n## Round 03 (2026-12-13 19:55)\n\n## B-27 (2026-12-14)\n\n## Round 01 (2026-12-13)\n';
  assert.deepEqual(orderSections(parseSections(md2)).map(s => s.title.split(' ')[0] + (s.round > 0 ? s.round : '')), ['Clip', 'Round1', 'Round3', 'Round4', 'B-27']);
});

test('a plan: newest row wins, "as before" and "copy (as round 01)" take the older scene, a guessed mark does not overrule a written one', () => {
  const md = `# Clip 99

## Round 01 (2026-12-13): the plan

| # | Shot | Film s | Test scene copied (file:line) |
| --- | --- | --- | --- |
| 1 | \`boom\` | 0-2.5 | DRUMMING S14 (\`drummingMoves.js\` 112) |
| 2 | \`hl1\` | 2.5-4 | close-up, rig lens |
| 3 | \`meet\` | 4-5 | copy of HORSE_RIDING S12 |
| 4 | \`clash\` | 5-6 | copy of HORSE_RIDING S12 |
| 5 | \`fin\` | 6-7 | the user's lens kept |

## Round B-28 (2026-12-14): the menu

| Scene | Beat it fits | Used | Why not |
| --- | --- | --- | --- |
| HORSE_RIDING S13 \`off\` | "Jura sheltered you" | **no** (row 3) | it needs Jura's gate and a Jura lord: a second place and a rider cast |
| CAMERA S12 flash | the clacks | yes | |

| # | Shot | Film s | Mark |
| --- | --- | --- | --- |
| 1 | \`boom\` | 0-2.5 | copy (as round 01) |
| 2 | \`hl1\` | 2.5-4 | invented (lens) |
| 3-5 | \`meet\` ... \`fin\` | 4-7 | as round 01 (fin: FACIAL S5) |

## Round B-30 (2026-12-15): what changed

| Shot | Clip s | What changed | Test scene, file:line |
| --- | --- | --- | --- |
| meet, clash | 4-6 | the lens moved | first7, clash7 (horseRidingMoves.js:546, 547) |
`;
  const shots = ['boom', 'hl1', 'meet', 'clash', 'fin'].map((name, i) => ({ name, at: i, end: i + 1 }));
  const plan = resolvePlan(md, shots, keys);
  const by = Object.fromEntries(plan.shots.map(s => [s.name, s]));
  assert.equal(by.boom.kind, 'copy'); assert.deepEqual(ids(by.boom.refs), ['DRUMMING S14']);
  assert.equal(by.hl1.kind, 'invented'); assert.equal(by.hl1.reason, 'lens');
  assert.equal(by.meet.kind, 'copy'); assert.deepEqual(ids(by.meet.refs), ['HORSE_RIDING first7']);
  assert.deepEqual(ids(by.clash.refs), ['HORSE_RIDING clash7']);
  assert.equal(by.fin.kind, 'copy'); assert.deepEqual(ids(by.fin.refs), ['FACIAL_ACTING S5']);
  const rows = menuRows(md, keys);
  assert.deepEqual(rows.map(r => r.used), ['no', 'yes']);
  assert.equal(reasonGroup(rows[0].why), 'dear');
});

test('reasons: dear, the story, a technical block, time, low', () => {
  assert.equal(reasonGroup('it needs Jura\'s gate, two horses and a Jura lord: a second place and a rider cast in this page'), 'dear');
  assert.equal(reasonGroup('needs a story change (low row): the horn is heard, not shown'), 'story');
  assert.equal(reasonGroup('row 2 (`slam` as BODY_ACTING S2\'s swing: a new arm move of the lead)'), 'technical');
  assert.equal(reasonGroup('not this round (medium row): the gate shots are the envoys\' lines'), 'time');
  assert.equal(reasonGroup('row 3 (low)'), 'low');
});

test('the scene menu: a CUT key, a menu id, consecutive ids joined, sub-scenes, an act, a name prefix', () => {
  const menu = { tests: {
    HORSE_RIDING: { scenes: [['S8', 40.07, 46.33], ['S9', 46.33, 51.13]], cut: [{ id: 'struck4', act: 'IV', at: 44.03 }, { id: 'down4', act: 'IV', at: 45.13 }, { id: 'ahead4', act: 'V', at: 46.33 }], shots: [], to: 81 },
    FACIAL_ACTING: { scenes: [['S3a', 9.5, 10.55], ['S3b', 10.55, 14.5], ['S3c', 14.5, 16.3]], cut: [], shots: [], to: 57.5 },
    CROWD_SHOTS: { scenes: [], cut: [], shots: [{ n: 7, at: 15.97, end: 18.5, name: 'C1 Horse after a rout' }, { n: 8, at: 18.5, end: 21.1, name: 'C2 A whip' }], to: 29.2 },
    BODY_ACTING: { scenes: [], cut: [], shots: [{ n: 16, at: 31.7, end: 33.1, name: 'VI: the two-handed lift' }, { n: 17, at: 33.1, end: 36.1, name: 'VI: the shove' }], to: 49 },
  } };
  assert.deepEqual(sceneSpan({ test: 'HORSE_RIDING', ids: ['S8'], key: 'struck4' }, menu), { from: 44.03, to: 45.13, how: 'cut `struck4`' });
  assert.equal(sceneSpan({ test: 'HORSE_RIDING', ids: ['S8', 'S9'], key: null }, menu).to, 51.13);
  assert.deepEqual([sceneSpan({ test: 'FACIAL_ACTING', ids: ['S3'] }, menu).from, sceneSpan({ test: 'FACIAL_ACTING', ids: ['S3'] }, menu).to], [9.5, 16.3]);
  assert.equal(sceneSpan({ test: 'CROWD_SHOTS', ids: ['C1'] }, menu).from, 15.97);
  assert.deepEqual([sceneSpan({ test: 'BODY_ACTING', ids: ['VI'] }, menu).from, sceneSpan({ test: 'BODY_ACTING', ids: ['VI'] }, menu).to], [31.7, 36.1]);
  assert.equal(sceneSpan({ test: 'ARM_ACTING', ids: ['S5'] }, menu), null);
  assert.equal(sceneSpan({ test: 'HORSE_RIDING', ids: ['S14'] }, menu), null);
});

test('scene-max OPPS rows and the captions audit: their rows, and one scene named twice', () => {
  const opps = '| # | Beat (film s) | What the clip does now | Test scene (id, file:line) | What the viewer would see | Replace / add | Story change | Value |\n| --- | --- | --- | --- | --- | --- | --- | --- |\n' +
    '| 1 | `charge` (4.9-8.0) | a turningWide | HORSE_RIDING V `ahead4` (horseRidingStory.js:78) | riders roar | add | none | **high** |\n';
  const rows = oppsRows(opps, keys);
  assert.deepEqual([rows[0].no, rows[0].value, ids(rows[0].refs)[0]], [1, 'high', 'HORSE_RIDING V ahead4']);
  assert.ok(sameScene(rows[0].refs, sceneRefs('copy: HORSE_RIDING V `ahead4`', keys)));
  const audit = '### Clip 10 · the war room\n\n| id | words | s | on screen | showable | proposal | pri |\n|---|---|---|---|---|---|---|\n' +
    '| ga-no-lu p2 | "Jura sheltered you the exact same way!" | 30.0-36.7 | hr1 | yes | 1.5 s: a lord of Jura waves them in; dear | high |\n' +
    '| ga-no-lu p3 | "Xander murdered..." | 36.7-42.1 | murder | yes | shown (B-28) | — |\n';
  const a = auditRows(audit);
  assert.equal(a.length, 1);
  assert.deepEqual([a[0].clip, a[0].id, a[0].cost], [10, 'ga-no-lu p2', 'dear']);
});
