// Skill test story for film/guides/CHARACTER.md (a rigged figure with an acting face, clothing in layers that never
// flicker, and the path driving the body):
//   Act I   (0.0 - 10.9 s)  The traveller: sets off from a standstill, walks the village road, slows, stops and looks
//                            at the tailor's screen, walks round it (a hood, a cape and bracers cut flush on purpose)
//   Act II  (10.9 - 19.5 s) The soldier: bursts round the screen at a run, sprints down the road, stops, turns on the
//                            spot and runs back behind the screen (an iron cap, a breastplate, pauldrons, greaves)
//   Act III (19.5 - 32.5 s) The lord: a stately walk out, turns on the spot to show cape, collar and crown, waves to
//                            the village, bows (an ermine collar, a crown band, a long cape, a belt)
export const CHARACTER_STORY = {
  id: 'skilltest-character',
  title: '试衣',
  englishTitle: 'THREE COATS',
  tagline: 'Walk · Run · Turn · Layers that never flicker',
  brand: 'BLOCKYLAND PICTURES  ·  CHARACTER SKILL TEST',
  duration: 32.5,
  fps: 24,
  posterTime: 26.0,
  noTitle: true,
  noEndCard: true,
  audioDir: null,
  lens: { fstop: 4.0 },
  lines: [],
  labels: [
    { from: 0.15, to: 2.6, text: '一 · 行 · Act I: The traveller walks' },
    { from: 10.8, to: 13.0, text: '二 · 跑 · Act II: The soldier runs' },
    { from: 19.8, to: 22.0, text: '三 · 转 · Act III: The lord turns' },
  ],
  moral: { zh: '', en: '' },
};
