import { sequence, timeRamp } from '../../../../cineShots.js';

// Clip 16 (VII.12-VII.15), round 01: the shots, the times of what happens, the lines (clip16/ANNOTATED_STORY.md).
export const FPS = 30;
const fr = t => Math.round(t * FPS);
const parts = [
  ['qinBack', 'qin', 1.0], ['qinFace', 'qin', 4.3], ['qiDoor', 'qi', 1.0], ['qiFace', 'qi', 3.4],
  ['yanBack', 'yan', 1.0], ['yanFace', 'yan', 2.7], ['jinBack', 'jin', 1.0], ['jinPair', 'jin', 6.8],
  ['chuBack', 'chu', 1.0], ['chuFace', 'chu', 3.6],
  ['city', 'citadel', 2.5], ['duel', 'citadel', 1.24], ['road', 'citadel', 1.1], ['lean', 'citadel', .96], // (round 04, M7: the road is his sight, between the block and the lean)
  ['ramIn', 'citadel', 1.7], ['brace', 'citadel', 1.7], ['run1', 'citadel', 1.1], ['bar', 'citadel', 1.9],
  ['crack', 'citadel', 1.05], ['hold', 'citadel', 2.1], ['split', 'citadel', .5], ['burst', 'citadel', 5.05], // (round 04, M1: the bar's split its own picture on blow 3)
];
export const SHOTS = sequence(0, parts.map(([name, scene, len]) => ({ name, scene, frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));

// what happens, in film time
const B1 = S.run1 + 1.05; // the first blow: the ram's cycle is 2.6 s (pulled back 1.05 s, a pause, run 1.0 s)
export const E = {
  IGNIS: S.qinBack + .7,             // "Another joke. Let it burn."
  BURN: S.qinBack + .7 + 2.33,       // "Let it burn." (the take's second phrase begins 2.33 s in)
  TURN: S.qinBack + .7 + 2.4,        // he turns his back on it, on the words
  FLORIN: S.qiFace + .5,             // "Fool me three times... goodnight." (round 02, B-47: half a second of the groggy look at the light first)
  COWER: S.qiFace + .5 + 1.55,       // both hands over his head under his line: in the take's pause after "...three times..." (1.50-2.13 s), covered 7 frames later, before "goodnight" (2.17 s)
  AARON: S.yanBack + 2.5,            // "...No." after 2.5 s of silence from the cut
  GEORGE: S.jinBack + .8,            // "Should Jin ride?"
  TUSKER: S.jinBack + 2.95,          // "You decide. You ALWAYS decide." (0.12 s at least after the take before it ends)
  LOOK: S.jinBack + 6.85,            // they look at each other (the take ends 0.1 s before), 0.9 s
  DRINK: S.chuFace - .05,            // her hand goes to the cup (the drink's start; grab 19 frames later). Round 04 (M9): the take and the sip in chuFace, filmed side-on
  VIRA: S.chuFace + 1.65,            // "I remembered." as the cup comes down from her lips (the take is 1.71 s: it ends 0.24 s before the cut, the smile held over it)
  NARR: S.city + .2,                 // "The beacon burned hour after hour..."
  BLOCK: S.duel + .55,               // the End-Walker's cut on the Praetorian's board (the test's block, 11.2)
  GLANCE: S.duel + .67,              // he glances over his shoulder at the road (the look's start): held through the road shot, his sight (round 04, M7)
  LEAN: S.duel + .55 + 64 / FPS,     // the End-Walker's level cut at his neck, as he turns back from the road: he leans out of it (round 04: after the road)
  TOUCH: S.ramIn + 1.4,              // the ram's head meets the oak
  BRACE: S.brace + .1,               // "Brace!"
  BOARDS: S.brace + .22,             // the boards come up against the leaves (the first; the others after)
  B: [B1, B1 + 2.6, B1 + 5.2, B1 + 7.8], // the four blows (the last bursts the gate)
  HOLD: S.hold - .25,                // "Hold! Hold the gate!" (the take's voice begins 0.38 s in, ends 2.25 s in: before the third blow)
};
export const LINES = [
  { id: 'ignis-burn', face: 'ignis', start: E.IGNIS, en: 'Another joke. Let it burn.', zh: '又是玩笑。让它烧吧。' },
  { id: 'florin-bed', face: 'florin', start: E.FLORIN, en: 'Fool me three times... goodnight.', zh: '骗了我三次……晚安吧您。' },
  { id: 'aaron-no', face: 'aaron', start: E.AARON, en: '...No.', zh: '……不去。' },
  { id: 'george-go', face: 'george', start: E.GEORGE, en: 'Should Jin ride?', zh: '晋国要出兵吗？' },
  { id: 'tusker-decide', face: 'tusker', start: E.TUSKER, en: 'You decide. You ALWAYS decide.', zh: '你决定。反正总是你决定。' },
  { id: 'vira-remembered', face: 'vira', start: E.VIRA, en: 'I remembered.', zh: '我可一直记着呢。' },
  { id: 'n-no-help', start: E.NARR, en: 'The beacon burned hour after hour. Not a single banner answered.', zh: '烽火烧了一个时辰又一个时辰，却没有一面旗帜前来回应。' },
  { id: 'c16-brace', face: 'sergeant', start: E.BRACE, en: 'Brace!', zh: '顶住！' },
  { id: 'c16-hold', face: 'sergeant', start: E.HOLD, en: 'Hold! Hold the gate!', zh: '顶住！顶住城门！' },
];
// (round 04, M8: camera-shots S20/S22) the burst's stroke slowed: from the frame after the fourth blow, 10 frames at a quarter
// speed, back to full speed over 6 more; after it the scene runs ~0.33 s behind the film. Bodies, the gate, the ram read BURST(t);
// the lens, the cuts and the sound stay on the film's clock (a cue for a scene event goes at BURST.film(event)).
export const BURST = timeRamp([{ t: E.B[3] + 1 / FPS, rate: .25, cut: true }, { t: E.B[3] + 11 / FPS, rate: .25 }, { t: E.B[3] + 17 / FPS, rate: 1 }]);
