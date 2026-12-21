import { sequence } from '../../../../cineShots.js';

// Clip 22 (III.2b, East-Hollow, 635 BC), the full order, 2026-12-20: the shots, the times of what happens, the three lines. Voices (public/cinema-broken-e4/audio/manifest.json, clip02/takeParts.mjs and the takes' envelopes at 48 Hz):
// ep4-dorian 3.99 s: "Unhand me, pig!" 0.17-1.5, "I am a prince of the royal house!" 2.02-3.88
// ep4-tu-dorian 6.55 s: "And I'm a piglin." 0.02-2.34, "We all have problems." 2.74-5.24, a low chuckle 5.80-6.54
// ep4-ilian-thanks 7.24 s: "Someone actually answered my scroll..." 0.00-3.44, "without me sending 'thoughts and prayers' first?!" 3.98-7.14
export const FPS = 30;
const fr = t => Math.round(t * FPS);
export const TAKE = { dorian: 3.99, tusker: 6.55, ilian: 7.24 };
const parts = [
  ['square', 3.2, 'square'],   // the square from its south-east corner, the keep behind: the raiders form their line, boards up; the caption; hooves coming (HORSE S12's line)
  ['charge', 3.0, 'road'],     // HERO: Jin's riders gallop in off the road, beside the captain (HORSE S12's run in, travelCam)
  ['line5', 2.6, 'square'],    // HORSE S12 `line5`: behind the line, the riders bearing down, each board up on its own frame
  ['cut5', 1.9, 'square'],     // HORSE S12 `cut5`: the captain's cut from the saddle over a board; the raider goes down where he stands
  ['bowl8', 1.9, 'square'],    // HORSE S12 `bowl8`: a raider bowled over by a horse's shoulder
  ['held5', 3.0, 'square'],    // HORSE S12 `held5`: the captain pulled up to a rear among them; the rest give way
  ['flee', 2.4, 'square'],     // Prince Dorian runs out of the keep's gate (his caption)
  ['grab', 2.4, 'square'],     // BODY S11: Tusker seizes him by the forearm as he runs and holds him fast
  // (round 02: the two lines cut as FACE S3 cuts them, each head at the test's size and whole; no frame held for a whole line)
  ['two', 2.3, 'square'],      // FACE S3e: the two-shot side-on, both faces cheated to the lens: "Unhand me, pig!"
  ['grin1', .8, 'square'],     // FACE S3d: the cut-in on Tusker's grin, the brows up, as Dorian goes on: "I am a prince..."
  ['dorian', 1.5, 'square'],   // Dorian's fury, pulling against the grip: "...of the royal house!"
  ['tusker', 2.9, 'square'],   // FACE S3c: Tusker's reply in close, not letting go: "And I'm a piglin."
  ['fury', 1.1, 'square'],     // a cut to Dorian's fury, struggling against the grip, under "We all..."
  ['tusker2', 2.9, 'square'],  // "...have problems." and his low chuckle
  ['banner', 2.8, 'yard'],     // a Jin rider pulls the rebel standard over in the keep's yard
  ['steps', 5.4, 'yard'],      // CROWD S12: the three at the head (Caspian, Ilian, a Jin rider) up the path and the steps, the lens going before them
  ['sit', 4.0, 'yard'],        // inside: Ilian comes in, turns at his throne and sits, Caspian beside it
  ['ilian', 1.9, 'yard'],      // FACE S4's snap: the brows jump, the eyes go wide, the mouth opens, a blink: "Someone actually answered my scroll..."
  ['flash', .3, 'flash'],      // CAM S12: a 9-frame flash of Jin's riders charging, under his words
  ['reverse', 1.4, 'yard'],    // the reverse: Caspian smiling at the Emperor's surprise
  ['ilian2', 4.1, 'yard'],     // "...without me sending 'thoughts and prayers' first?!", to Caspian
  ['end', 5.2, 'yard'],        // END: Ilian on his throne, Caspian bowing beside it, the standard on the ground; trumpets, cheers
];
export const SHOTS = sequence(0, parts.map(([name, len, scene]) => ({ name, scene, frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
export const L_D = S.two + .35, L_T = S.tusker + .3, L_I = S.ilian + .45;   // the three lines start (Ilian's .45 in: his surprise's snap is seen, 4 frames clear of the cut)
export const E = {
  CUT: S.cut5 + .75,             // the captain's blade lands (HORSE S12's TC8): every key of his ride is placed from it, as the test's
  BOWL: S.bowl8 + .55,           // the trooper's horse's shoulder reaches the raider (the test's TB8)
  BOARDS: S.line5 + .2,          // the line's boards come up from here, each man on his own frame
  RUN0: S.flee + .4,             // Dorian starts out of the yard (round 02: he runs at 4.6-4.8 m/s into the catch)
  GRAB: S.grab + .75,            // Tusker's hand closes on his forearm
  PULL: S.banner + .55,          // the rider's hand on the standard's pole; it goes over
  DOOR: S.steps + 5.6,           // Ilian at the hall's door (the three walk at 1.3 m/s; every key of their walk is placed from it)
  SIT: S.sit + 3.55,             // Ilian is down on the throne (he sits over the 0.9 s before)
  BOW: S.end + .8,               // Caspian bows
  TRUMPET: S.end + .2, CHEER: S.end + 1.4,
  L_D, L_T, L_I,
};
export const LINES = [
  { id: 'ep4-dorian', who: 'dorian', face: 'dorian', start: L_D, en: 'Unhand me, pig! I am a prince of the royal house!', zh: '放开我，你这头猪！我可是王室的王子！',
    parts: [{ at: 0, en: 'Unhand me, pig!', zh: '放开我，你这头猪！' }, { at: 2.0, en: 'I am a prince of the royal house!', zh: '我可是王室的王子！' }] },
  { id: 'ep4-tu-dorian', who: 'tusker', face: 'tusker', start: L_T, en: 'And I\u2019m a piglin. We all have problems.', zh: '俺还是头猪灵呢。谁还没点烦恼。',
    parts: [{ at: 0, en: 'And I\u2019m a piglin.', zh: '俺还是头猪灵呢。' }, { at: 2.7, en: 'We all have problems.', zh: '谁还没点烦恼。' }] },
  { id: 'ep4-ilian-thanks', who: 'ilian', face: 'ilian', start: L_I, en: 'Someone actually answered my scroll... without me sending \u201cthoughts and prayers\u201d first?!', zh: '居然真有人看了寡人的诏书发兵勤王……这次寡人甚至还没先寄去空口祈福呢！',
    parts: [{ at: 0, en: 'Someone actually answered my scroll...', zh: '居然真有人看了寡人的诏书发兵勤王……' }, { at: 3.95, en: 'without me sending \u201cthoughts and prayers\u201d first?!', zh: '这次寡人甚至还没先寄去空口祈福呢！' }] },
];
