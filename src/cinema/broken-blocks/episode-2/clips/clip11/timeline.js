import { sequence } from '../../../../cineShots.js';

// Clip 11 (III.2, Corin's three questions). Round B-24 (2026-12-14, the user's notes: "Why do we need the crops at all? ... make sure we can see clearly the Qi army marching"; captions for Luvale's palace and each
// new face; "show the relevant scene of each of the conversation"). The film opens on Qi's column marching on Luvale's highway (local x 130 -> 121, west, 1.5 m/s), then the user's window (the dust), the hall,
// and under each line the scene it names: the host against Luvale's few on the wall; the storehouse (bread and silk to the captains); the common people, empty-handed; the ancestral temple (one plain
// offering, the head bowed); the hall of judgement (two farmers, the ruling, the bow); the citizens at the gate before the Duke's horse. Corin's shakes and nod stay short cuts on his face.
// PLAN (film seconds; S/clips/clip11/ANNOTATED_STORY.md "Round B-24"):
//   0-5.5 march (CROWD D1: high over the column, then a crane down with no cut to the three who lead it; the captain's call at 3.6)   5.5 palace (outside: the walls, the gate, the hall over them)   8.1-9.6 host (the window: the dust)   9.6 buckle   12.2 step   14.8 co-ask: wall (the host, Luvale's few), ca1, ca2
//   23.7 lu-answer1: store1 (bread), store2 (silk)   30.2 co-shake1: people, s1 (the shake)   36.2 lu-answer2: temple, l2 (the vow)   44.8 co-shake2: s2
//   48.9 lu-answer3: judge1 (the farmers argue), judge2 (the ruling, the bow)   58.0 co-nod: n1 (the eyes), g1 (the gate, the horse, the bar), n2 (the grip), g2 (the cheer) to 72.6
export const FPS = 30;
const fr = t => Math.round(t * FPS);
export const TAKE = { ca: 8.3, a1: 6.064, s1: 5.51, a2: 8.12, s2: 3.59, a3: 8.61, nod: 12.148 };   // public/cinema-broken-e2/audio/manifest.json
const parts = [['march', 5.5], ['palace', 2.6], ['host', 1.5], ['buckle', 2.6], ['step', 2.6],
  ['wall', 3.2], ['ca1', 2.4], ['ca2', 3.3],
  ['store1', 3.2], ['store2', 3.3],
  ['people', 2.9], ['s1', 3.1],
  ['temple', 4.4], ['l2', 4.2],
  ['s2', 4.1],
  ['judge1', 3.5], ['judge2', 5.6],
  ['n1', 2.5], ['g1', 5.6], ['n2', 2.5], ['g2', 4.0]];
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: 'keep', frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
export const E = {
  DOWN: 1.9, WITH: 3.3, CALL: 3.6,   // D1 (crowdShotsStory.js:41 MARCH, scaled to 5.5 s): the big view until DOWN, the crane until WITH, then the three; the captain's call
  HEAD0: 130, MARCH: 1.5,   // Qi's column: its first rank at local x 130 at t 0, marching west along the highway at 1.5 m/s (the window sees it at x 121-116, the wall at x 108-103)
  WALK: 9.4,                // Lucian starts across the hall (buckling: the straps)
  OUT: 10.6,                // Corin steps out of the crowd; the crowd reacts from 11.2
  BLOCK: 13.55,             // he is in the doorway
  STOP: 14.4,               // Lucian pulls up short
  CA: 14.8, A1: 23.7, S1: 30.2, A2: 36.2, S2: 44.8, A3: 48.9, NOD: 58.0,
  PICK1: 23.85,             // the storehouse: Lucian takes up a loaf, holds it out to the first captain, who takes it and bows
  PICK2: 26.95,             // the folded silk, to the second captain, who bows
  SHAKE1: 33.2, SHAKE2: 45.1,   // Corin's head shakes ("They won't die for that"; "Good intentions don't win battles")
  HOLD: 36.18, PUT: 36.55, PRAY: 37.7,   // the temple: the offering in his hand, set on the altar, the hands together and the head bowed
  OATH: 40.65,              // the raised hand ("I keep strict faith with heaven and our vows!")
  LEAN: 49.0,               // the hall of judgement: he leans in to hear the two farmers, who argue in turn (49.0, 50.3, 51.6)
  POINT: 54.2,              // he rules: the point at the one in the right
  BOWF: 55.3,               // the other bows and accepts
  EYES: 58.2,               // Corin's eyes light
  BAR: 63.0,                // the gate's bar lifts (to 65.0); the leaves swing out from 64.6
  GRIP: 66.4,               // his hand closes on the grip
  CHEER: 68.75,
};
// the captions (the story's ON SCREEN, III.2): the place as the picture first reaches the palace, each new face on his first shot; none over a subtitle (the first line starts at 14.8)
export const LABELS = [
  { from: 5.6, to: 9.5, text: 'Luvale · the Duke\'s palace  /  鲁国 · 公宫' },
  { from: 9.7, to: 12.15, text: 'Lucian, Duke of Luvale  /  鲁庄公' },
  { from: 12.3, to: 14.75, text: 'Corin, a commoner of Luvale  /  曹刿' },
];
export const LINES = [
  { id: 'co-ask', who: 'corin', face: 'corin', start: E.CA, en: 'My lord, Qi outnumbers us two to one. Why are you marching out—and what are you counting on to win?',
    parts: [{ at: 0, en: 'My lord, Qi outnumbers us two to one.', zh: '君上，齐军兵力倍于我。' }, { at: 3.1, en: 'Why are you marching out—and what are you counting on to win?', zh: '您凭什么出战？又靠什么打赢？' }] },
  { id: 'lu-answer1', who: 'lucian', face: 'lucian', start: E.A1, en: 'I never hoard food or silk—I share every ration and robe with my captains!', zh: '衣食所安，弗敢专也，必以分人！' },
  { id: 'co-shake1', who: 'corin', face: 'corin', start: E.S1, en: "Small favors don't reach the common people. They won't die for that. Try again.",
    parts: [{ at: 0, en: "Small favors don't reach the common people.", zh: '小惠未徧，民弗从也。' }, { at: 2.9, en: "They won't die for that. Try again.", zh: '还不够。' }] },
  { id: 'lu-answer2', who: 'lucian', face: 'lucian', start: E.A2, en: 'In the ancestral temple, I never exaggerate my offerings—I keep strict faith with heaven and our vows!',
    parts: [{ at: 0, en: 'In the ancestral temple, I never exaggerate my offerings—', zh: '牺牲玉帛，弗敢加也，' }, { at: 4.4, en: 'I keep strict faith with heaven and our vows!', zh: '必以信！' }] },
  { id: 'co-shake2', who: 'corin', face: 'corin', start: E.S2, en: "Good intentions don't win battles. What else?", zh: '小信未孚，神弗福也。还有呢？' },
  { id: 'lu-answer3', who: 'lucian', face: 'lucian', start: E.A3, en: "Every lawsuit—big or small—I hear it myself. Even when I can't check every detail, I judge strictly by truth and fairness!",
    parts: [{ at: 0, en: 'Every lawsuit—big or small—I hear it myself.', zh: '小大之狱，' }, { at: 3.5, en: "Even when I can't check every detail, I judge strictly by truth and fairness!", zh: '虽不能察，必以情！' }] },
  { id: 'co-nod', who: 'corin', face: 'corin', start: E.NOD, en: 'That is loyalty to your people. When a ruler stands with his citizens, the citizens will stand in front of his horse. Take me with you, my lord—Luvale is ready to fight!',
    parts: [{ at: 0, en: 'That is loyalty to your people.', zh: '忠之属也！' }, { at: 2.5, en: 'When a ruler stands with his citizens, the citizens will stand in front of his horse.', zh: '君上心里装着百姓，百姓就敢挡在君上马前！' }, { at: 8.1, en: 'Take me with you, my lord—Luvale is ready to fight!', zh: '请让草民随行——鲁国上下，已成铁板一块！' }] },
];
