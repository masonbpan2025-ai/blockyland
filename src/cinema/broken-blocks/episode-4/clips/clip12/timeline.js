import { sequence } from '../../../../cineShots.js';

// Clip 12 (II.2d, Cairnhold's bathhouse: the peeping duke, the bucket and the gate, 637 BC), the speed process, 2026-12-19: the shots, the times of what happens, the line.
// The arm moves' times are the gestures' own frame counts (cineGesture.js: pickUp grab 20 f / carried 32 f at tempo 1; throwOver wound 12 f, release 17 f, through 24 f, end 40 f at tempo 1); clip12.js warns on the page when they differ.
export const FPS = 30;
const fr = t => Math.round(t * FPS);
// the take (public/cinema-broken-e4/audio/manifest.json; clip02/takeParts.mjs): ep4-cairn-peek 6.71 s: "They say his ribs are fused into one solid block!" 0.46-4.78; "Let me see, let me see!" 5.54-6.58
export const TAKE = { peek: 6.71, p2: 5.54 };
const parts = [
  ['bath', 3.0],       // Caspian bare to the waist in the pool, washing off the road; caption 1
  ['wash', 3.2],       // closer: cupped hands scoop water to his face (ARM G8's lift, empty hands)
  ['sense', 3.4],      // his eyes find the window, then his head turns (FACE S1)
  ['peek', 4.9],       // the giggling face of the Duke of Cairnhold at the open shutter, on his barrel (FACE S4); caption 2; "They say his ribs ..."
  ['react', 1.8],      // Caspian at the pool's edge picks up the bucket (ARM G6): "Let me see, let me see!"
  ['throwS', .57],     // HERO: the overarm throw, from the side (ARM G12-G13): the wind-up to the release
  ['throwF', .4],      // from the front: the release's follow-through, the bucket coming
  ['throwB', .45],     // from behind him: the bucket's arc up to the window
  ['duke', 2.0],       // the water bursts over his face (CAM S11's snap zoom), the soaked face held, then he staggers
  ['shut', 2.6],       // outside: he reels back off the barrel and falls; the shutter bangs shut above him
  ['after', 2.6],      // Caspian's wry satisfaction
  ['walk', 5.2],       // out in the street in his road clothes, striding to the gate
  ['gate', 6.2],       // through the town gate; the oak doors slam behind him
];
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: ['walk', 'gate'].includes(name) ? name : 'bath', frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
export const E = {
  CAP1: .3, CAP2: S.peek + .2,                  // the captions, one at a time, 2.6 s each
  SENSE: S.sense + .3, TURN0: S.sense + 1.2, TURN1: S.sense + 2.3,   // the eyes find the window; the body turns to it
  OPEN0: S.sense + 1.9, OPEN1: S.sense + 2.5,   // the shutter swings open from outside
  LINE: S.peek - .1,                            // ep4-cairn-peek (6.71 s)
  LINE_END: S.peek - .1 + 6.71,
  WADE0: S.peek + .5, WADE1: S.peek + 3.9, WASH0: .3, WASH1: S.wash + .15,   // two scoops: one in the wide, one in the close
       // he wades to the pool's edge, off screen
  PICK: S.react - .15,                          // ARM G6: the bucket lifted (grab 20 f, carried 32 f)
  THROW: S.throwS - .1,                         // overarm throw at tempo 1: the wind-up begins .1 s before the cut, release at 17 f
  RELEASE: S.throwS - .1 + 17 / 30,
  HIT: S.duke,                                  // the bucket's water bursts on his face
  RECOIL: S.shut + .1,                          // the soaked face is held to the cut, then he reels back and topples off the barrel
  SHUT0: S.shut + 1.5, SHUT1: S.shut + 1.85,     // the shutter swings shut (bangs at SHUT1)
  WALK0: S.walk, WALK1: S.gate + 6.2,           // the road from x 33 to x 50 at one pace
  SLAM0: S.gate + 3.2, SLAM1: S.gate + 3.7,     // the oak doors swing to and bang
};
export const LINES = [
  { id: 'ep4-cairn-peek', who: 'cairnholdDuke', face: 'duke', start: E.LINE, en: 'They say his ribs are fused into one solid block! Let me see, let me see!', zh: '听说他的肋骨长成了一整块！让我瞧瞧，让我瞧瞧！',
    parts: [{ at: 0, en: 'They say his ribs are fused into one solid block!', zh: '听说他的肋骨长成了一整块！' }, { at: TAKE.p2, en: 'Let me see, let me see!', zh: '让我瞧瞧，让我瞧瞧！' }] },
];
