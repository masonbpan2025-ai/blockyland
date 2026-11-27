// Skill test for the archery skill (film/guides/ARCHERY.md, .claude/skills/archery): a piglin shoots three crossbow
// bolts at an iron golem; the golem is hit, steps back, and falls at the third. No spoken lines: the shot carries it.
//   0.0-1.05   the golem advances, heavy and slow
//   1.05-2.2   the piglin shoulders its crossbow, aims; bolt 1 (release 2.05)
//   2.2-3.05   bolt 1 strikes the chest: a clank, a red flash, the golem steps back
//   3.05-4.95  the piglin cocks and loads; a tight aim past its head; bolt 2 (release 4.8)
//   4.95-6.3   bolt 2 strikes: two steps back, the golem looks down at the bolts, shakes it off, comes on
//   6.3-8.0    the piglin reloads, seen past the golem; a long aim; bolt 3 (release 7.9)
//   8.0-9.7    bolt 3 strikes, a hit-stop, the golem staggers and topples onto its back
//   9.7-12.2   the piglin celebrates over the fallen golem; wide on the two of them
export const ARCHERY_PIGLIN_STORY = {
  id: 'skilltest-archery-piglin', title: '三支弩箭', englishTitle: 'THREE BOLTS', tagline: 'Archery skill test',
  brand: 'BLOCKYLAND PICTURES  ·  SKILL TESTS', duration: 12.2, fps: 24, posterTime: 8.3,
  lines: [], labels: [],
  moral: { zh: '', en: '' }, noTitle: true, noEndCard: true,
  lens: { fstop: 5.6 },
};

export const ARCHERY_PIGLIN_REVIEW_TIMES = [.6, 1.4, 1.9, 2.06, 2.3, 2.7, 3.5, 4.5, 4.81, 5.05, 5.8, 6.7, 7.3, 7.91, 8.15, 8.8, 9.3, 10.4];
