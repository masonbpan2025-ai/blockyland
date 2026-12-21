import { sequence } from '../../../../cineShots.js';
import { archerShotTimes } from '../../../../cineArcherShot.js';
import * as DR from '../../../../cineDrum.js';
import * as C4 from '../clip04/timeline.js';
import * as C5 from '../clip05/timeline.js';

// Clip 6 (I.2d, the Redwater: Sorin reads aloud on his knoll as the rout runs past; a Chu archer on the far bank draws, the arrow flies in the test's slow
// motion and goes into his thigh on "OW!"; he staggers; Milo gallops up leading his horse and stops sliding; Sorin limps to it and climbs on, slow and
// clumsy; they gallop away, an arrow hissing past him into the turf as he ducks; "Retreat! Gentlemanly retreat!"; on the far bank Zoltan's cocked brow,
// "Rules?", the held field, and the scowl), the full order, 2026-12-19. The world's clock runs on from clip 5's last frame (C5.END): the battle's s and the
// Redwater clock rw are clip 5's at C5.END plus the scene's own second (the archery kit's scene clock: slowed in the flight, held for the hit-stop).
export const FPS = 30;
const fr = t => Math.round(t * FPS), F = 1 / FPS;
/** The battle's second and the Redwater clock at the SCENE time sc (sc 0 is clip 5's last frame). */
export const sOf = sc => C5.sOf(C5.END + sc), rwOf = sc => C5.rwOf(C5.END + sc);
// the shot: from the archer's place on the far bank, before the reserve's west end, to Sorin's thigh on the knoll (local metres)
export const ARCHER = [-27.5, 15.2], SO = [-48.4, -55.7];
export const READ = 4.0;                                                  // the read shot, then the archer's three
export const TM = archerShotTimes({ at: READ, distance: Math.hypot(SO[0] - ARCHER[0], SO[1] - ARCHER[1]), speed: 60 });
const [D, L, H] = TM.shots;
// the takes (clip06/onsets.mjs, the manifests): where in each the words and the blows are
export const TAKE = { page: 1.2, so3: 2.44, ow: 1.92, so4: 6.23, zo: 9.12, zo2: 1.33, zo3: 5.41 };
const parts = [
  ['read', READ],              // Sorin on his knoll, the rout running past behind him: the book up and open, "Page one hundred:"
  ['draw', D.frames * F],      // ARCH S2 `draw`: the Chu archer on the far bank, the lens going in as he pulls (archerShotTimes)
  ['slow', TM.slowFrames * F],  // ARCH S2 `slow`: the release again in slow motion, the archer sharp, the reserve behind him soft; the kit's rack to the arrow ("A gentleman never—")
  ['fly', (L.frames - TM.slowFrames) * F],   // (round 02) the arrow followed over the river (arrowCam beside it, its trail), then from behind it, the lens landing on Sorin
  ['hit2', H.frames * F],      // ARCH S2 `hit2`: the arrival in his thigh, "OW!" on the hit frame (impactCam, the hit-stop)
  ['stagger', 1.5],            // AR.stagger: he staggers, the arrow in his thigh, the book still on his palm
  ['milo', 2.8],               // HORSE S5: Milo over the knoll's brow at the gallop, Sorin's horse led on the rein beside him, the sliding stop
  ['mount', 4.8],              // HORSE S1 `onSeat` (the riding test's): behind the led horse's near side, Sorin limps to the top's edge and climbs on by the stirrup, nobody helping; they start
  ['go', 2.0],                 // (round 02: a cut, not a swing) a still wide from outside the knoll's south-west: the two come off the ring and down the slope at the gallop
  ['away', 2.6],               // HORSE S6 `hunted`/`duck`: beside them at the gallop; Sorin ducks low by the neck as an arrow hisses over him
  ['stuck', 1.5],              // HORSE S6 `stuck`: the arrow quivering in the turf, the two riders going away beyond it ("Wait—")
  ['flee', 5.2],               // beside him at the gallop, clinging on, the book open on his palm and a wet page turned: "...Chapter Four! Retreat! Gentlemanly retreat!"
  ['brow', 2.2],               // FACE S2: Zoltan on his black horse on the far bank, a brow up as he watches them go; "Rules?" to his bannerman
  ['field', 3.7],              // the field Chu holds, from behind Zoltan and his banner: "Chu has only one rule: win."
  ['scowl', 4.5],              // CAM S14: from below, tilted, pushing in: the brows drop into the scowl; "Remember that, if Jin ever stands up."
];
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: 'redwater', frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));
// the beats in FILM time (the code takes the scene's time from the kit's clock: after the hit-stop it is the film's less a fixed lag)
export const E = {
  UP: .3,                       // the book comes up to his reading place (clip 3's readKey: 10 frames)
  OPENED: .85,                  // and flips open on his palm
  PAGE: 1.25,                   // ep4-so3-page, "Page one hundred:" (1.2 s)
  HIT: TM.hit,                  // the arrow in his thigh (the kit's film time of the arrival)
  SO3: TM.hit - TAKE.ow,        // ep4-so3: "'A gentleman never—' OW!", its OW on the hit frame
  ARRIVE: S.milo + .55,         // Milo's head over the brow
  SKID: S.milo + 1.55, STOP: S.milo + 2.35,   // the sliding stop (ridePath skids)
  LIMP: S.milo + 1.2,           // Sorin turns to the horses coming and limps to the top's edge by his horse's near shoulder
  ON: S.mount + 2.0,           // getOn: his hands to the saddle (seated about 2.2 s on)
  SEAT: S.mount + 4.27,         // down in the saddle (getOn's seated: film 19.5)
  GO: S.mount + 4.6,           // the two horses go: the gathered start, turning right off the knoll's top, then the gallop
  DUCK: S.away + 1.25, PASS: S.away + 1.7,    // he ducks; the arrow over his back
  SO4: S.stuck + .45,           // ep4-so4 (6.23 s)
  FLIP: S.flee + 3.45,          // a wet page turned, on "Retreat!"
  ZO: S.brow + 1.0,              // ep4-zo-rules2 (9.12 s): "Rules?" in `brow`, "Chu has only one rule: win." over the field, the rest on the scowl
  SCOWL: S.scowl + .35,         // the brows drop (FACE S2: front, then the drop, 0.12 s later)
};
export const LINES = [
  { id: 'ep4-so3-page', who: 'sorin', face: 'sorin', start: E.PAGE, en: 'Page one hundred:', zh: '第一百页：' },
  { id: 'ep4-so3', who: 'sorin', face: 'sorin', start: E.SO3, en: '\u201cA gentleman never\u2014\u201d OW!', zh: '\u201c君子从不——\u201d哎哟！',
    parts: [{ at: 0, en: '\u201cA gentleman never\u2014\u201d', zh: '\u201c君子从不——\u201d' }, { at: TAKE.ow, en: 'OW!', zh: '哎哟！' }] },
  { id: 'ep4-so4', who: 'sorin', face: 'sorin', start: E.SO4, en: 'Wait\u2014shooting my leg wasn\u2019t in Chapter Four! Retreat! Gentlemanly retreat!', zh: '等等——射我大腿这招第四章里没写啊！撤退！优雅地撤退！',
    parts: [{ at: 0, en: 'Wait\u2014', zh: '等等——' }, { at: .91, en: 'shooting my leg wasn\u2019t in Chapter Four!', zh: '射我大腿这招第四章里没写啊！' }, { at: 3.82, en: 'Retreat! Gentlemanly retreat!', zh: '撤退！优雅地撤退！' }] },
  { id: 'ep4-zo-rules2', who: 'zoltan', face: 'zoltan', start: E.ZO, en: 'Rules? Chu has only one rule: win. Remember that, if Jin ever stands up.', zh: '规矩？楚国只有一条规矩：打赢。将来晋国若敢出头，也给我记住这一条。',
    parts: [{ at: 0, en: 'Rules?', zh: '规矩？' }, { at: TAKE.zo2, en: 'Chu has only one rule: win.', zh: '楚国只有一条规矩：打赢。' }, { at: TAKE.zo3, en: 'Remember that, if Jin ever stands up.', zh: '将来晋国若敢出头，也给我记住这一条。' }] },
];
// the drums run on from clip 5 (each drum's own strikes, clip 5's, in this clip's SCENE time)
// (and on past where clip 5's list stops: the doubled beat, humanized, each drum its own seed)
export const DRUMS = C5.DRUMS.map((d, i) => {
  const own = d.strikes.map(s => ({ ...s, t: s.t - C5.END })).filter(s => s.t > -.6), last = own.at(-1).t, P2 = 60 / (2 * C4.SLOW);
  const more = DR.humanize(DR.drumBeats([{ from: last + P2, to: 70, bpm: 2 * C4.SLOW, power: 1.05, accent: 4, accentBy: .15 }]), { seed: 61 + 7 * i, spread: .01 });
  return { ...d, strikes: own.concat(more.filter(s => s.t > last + .5 * P2)) };
});
