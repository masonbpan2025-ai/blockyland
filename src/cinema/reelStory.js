// The cinematic test reel: 15 seconds that exercise everything the renderer is meant to improve, rendered the same
// way before and after each phase of work (docs: film/guides/CINEMA_RENDERING.md).
//   0–4 s    a walk and a jump onto a ledge           (motion, contact shadows, soft shadow edges)
//   4–7 s    a fast sword swing at a sparring partner (motion blur, squash of the swing)
//   7–10.5 s a close two-shot with a rack focus        (shallow depth of field, faces)
//   10.5–15 s a torch-lit cave, daylight behind        (bloom, ambient occlusion in corners, mixed light)
export const REEL_STORY = {
  id: 'test-reel', title: '试片', englishTitle: 'CINEMATIC TEST REEL', tagline: 'Fifteen seconds of light, lens and motion',
  brand: 'BLOCKYLAND PICTURES  ·  RENDER TESTS', duration: 15, fps: 24, posterTime: 8.2,
  lines: [], labels: [],
  moral: { zh: '', en: '' }, noTitle: true, noEndCard: true,
  // the default lens: a 35 mm-style f/4, focused where each camera looks (shots override it)
  lens: { fstop: 4 },
  // the renderer: light shafts stronger than the default, so the test shows them
  cine: { shafts: { strength: 2.5 } },
};

export const REEL_REVIEW_TIMES = [1.2, 2.8, 3.6, 4.8, 5.1, 5.6, 7.6, 9.6, 11.6, 13.4, 14.4];
