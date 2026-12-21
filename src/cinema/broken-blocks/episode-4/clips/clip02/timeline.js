import { sequence } from '../../../../cineShots.js';

// Clip 2 (I.1, Goldport in chaos, 643 BC; I.1b, Sorrel takes Qi's place, 642 BC), the speed process, 2026-12-18 (B-06: the flight lines, the FLASH, I.1b): the shots, the times of what happens, the lines.
export const FPS = 30;
const fr = t => Math.round(t * FPS);
// the takes' lengths (public/cinema-broken-e4/audio/manifest.json; clip02/takeParts.mjs lists the phrases): ep4-qi-chaos 4.67; ep4-yo-flee 3.63 ("When they stop fighting," 0-1.0, "they'll ask who bricked up their father's door!" 1.22-3.62);
// ep4-sl-flee 8.01 ("Worse. Prince Zane fled to Sorrel-" .28-3.72, "and he'll come back with Sorrel's army." 4.26-6.64, "Ride!" 7.14-7.9); ep4-so-claim 7.83 ("Qi has a duke again! And the lords need a new leader-" 0-3.72,
// "a true gentleman, to keep Chu out of the north." 3.94-6.88, "Me!" 7.38-7.82); ep4-sorrel-cheer 2.39
export const TAKE = { chaos: 4.67, yo: 3.63, sl: 5.41, so: 7.83, cheer: 2.39 };
const parts = [
  ['wide', 4.0],                                  // I.1: the palace yard in the sun: two sons wrestle over the buckle, the others brawl; the sons' screech (ep4-qi-chaos)
  ['wrestle', 2.2],                               // the two faces over the buckle (BODY S11's grab and struggle)
  ['buckle', 1.8],                                // the buckle between two fists, pulled and twisted
  ['brawl', 4.4],                                 // a shove with an empty hand, a step back from a cut (FIGHT IV-V)
  ['kick', 4.0],                                  // a son kicked flat on his back (SWORD S7)
  ['slip', 2.3],                                  // Yorick and Slythe slip away through the brawl: ep4-yo-flee "When they stop fighting, they'll ask who"
  ['flash', 9 / FPS],                             // FLASH (CAMERA S12, 9 frames): episode 3's three setting the bricks into Haldor's doorway, under "bricked up"
  ['slip2', 1.8],                                 // ... "their father's door!": Yorick's face as he goes
  ['sface', 2.9],                                 // B-06b: Slythe's face as he walks toward the horses: "Worse. Prince Zane fled to Sorrel\u2014" (ep4-sl-flee2)
  ['mount', 4.4],                                 // they run to two saddled horses and vault on (HORSE S2 hurry); ep4-sl-flee
  ['gallop', 2.4],                                // the gallop (HORSE S4)
  ['gate', 2.2],                                  // out of the palace gate
  ['gatein', 3.2],                                // I.1b, 642 BC: Sorrel's column through the gate, Sorin and Zane at its head (CROWD S10)
  ['column', 2.8],                                // the column on the march toward the lens, Sorin's book in his right fist
  ['kneel', 2.4],                                 // Haldor's other sons kneel in a row before the palace steps
  ['hand1', 2.4],                                 // the son who wrestled for the buckle holds it up; Sorin takes it (ARM G6-G7)
  ['hand2', 2.0],                                 // Sorin hands it to Zane
  ['bow', 2.4],                                   // the court bows its heads (ARM G20)
  ['zcut', 1.7],                                  // B-06b: "Qi has a duke again!" cuts away to what it tells: Zane with the buckle, the sons bowed behind him
  ['hero', 6.6],                                  // HERO (BODY S7 under CAMERA S4's low lens): Sorin turns to the yard, the book on a straight arm to the sky; ep4-so-claim
  ['cheer', 3.0],                                 // Sorrel's soldiers cheer, fists up (ARM G21); ep4-sorrel-cheer
];
export const SHOTS = sequence(0, parts.map(([name, len]) => ({ name, scene: name === 'flash' ? 'chambers' : 'goldport', frames: fr(len) })), { fps: FPS });
export const END = SHOTS.end, FRAMES = fr(END);
export const S = Object.fromEntries(SHOTS.map(shot => [shot.name, shot.at]));

export const E = {
  LINE: .2,                         // ep4-qi-chaos (4.67 s)
  FK: S.kick + 1.55,                // the kick's contact (SWORD S7)
  YO: S.slip + .15,                 // ep4-yo-flee (3.63 s); the FLASH is at "bricked up" (2.15 s into the line), the shot after "ask who"
  SL: S.sface + .1,                 // ep4-sl-flee2 (the take's length in TAKE.sl), from his face, then as they run to the horses
  MOUNT_Y: S.mount + 2.7,           // Yorick's hands on his saddle (the quick mount's at); seated about .85 s after, then the gallop
  MOUNT_S: S.mount + 3.1,           // Slythe's, behind him
  // I.1b
  GATE0: S.gatein, GATE1: S.column, HALT: S.hand1 - .1,   // the column's two legs: through the gate (to the cut), then in to the halt
  TAKE1: S.hand1 + .3,              // the son holds the buckle out, Sorin's left hand takes it (G7 give / G6 take: both fists on the plate .53 s after the start)
  GIVE2: S.hand2 + .1,              // Sorin holds it out to Zane, Zane takes it (the fists meet .37 s after the start)
  TURN_E: S.bow + .2,               // Sorin faces the court again (east)
  TURN_W: S.bow + 1.5,              // ... and turns to his soldiers and the yard (west)
  RAISE: S.zcut - .3,               // the book up on a straight arm (15 frames), begun before the first word and up by it: the arm is up when the hero lens opens
  HERO: S.hero,                     // the hero lens opens on Sorin alone (year.lens.hero), the push-in on "Me!" from SO + 6.5
  SO: S.zcut + .1,                  // ep4-so-claim (7.83 s)
  BOW: S.bow + .25,                 // the first head goes down (no two together: .22 s apart)
  CHEER: S.cheer + .1,              // ep4-sorrel-cheer (2.39 s); the first fist goes up .12 s before
};
export const LINES = [
  { id: 'ep4-qi-chaos', who: 'qiSons', face: 'sonA', start: E.LINE, en: 'It\u2019s mine! No, Father promised me! Let go of my cloak!', zh: '是我的！放屁，父君明明传给我！松开我的披风！' },
  { id: 'ep4-yo-flee', who: 'yorick2', face: 'yorick', start: E.YO, en: 'When they stop fighting, they\u2019ll ask who bricked up their father\u2019s door!', zh: '等他们打完了，就该追查是谁把老主公的门砌死了！',
    parts: [{ at: 0, en: 'When they stop fighting,', zh: '等他们打完了，' }, { at: 1.22, en: 'they\u2019ll ask who bricked up their father\u2019s door!', zh: '就该追查是谁把老主公的门砌死了！' }] },
  { id: 'ep4-sl-flee3', who: 'slythe2', face: 'slythe', start: E.SL, en: 'Worse. Prince Zane fled to Sorrel\u2014he\u2019ll be back with Sorrel\u2019s army. Ride!', zh: '更糟——公子昭逃去了宋国，他会带着宋国大军回来。快走！',
    parts: [{ at: 0, en: 'Worse. Prince Zane fled to Sorrel\u2014', zh: '更糟——公子昭逃去了宋国，' }, { at: 2.94, en: 'he\u2019ll be back with Sorrel\u2019s army. Ride!', zh: '他会带着宋国大军回来。快走！' }] },
  { id: 'ep4-so-claim', who: 'sorin', face: 'sorin', start: E.SO, en: 'Qi has a duke again! And the lords need a new leader\u2014a true gentleman, to keep Chu out of the north. Me!', zh: '齐国又有国君了！诸侯也需要一位新盟主——一位真正的君子，把楚国挡在北方之外。那就是我！',
    parts: [{ at: 0, en: 'Qi has a duke again! And the lords need a new leader\u2014', zh: '齐国又有国君了！诸侯也需要一位新盟主——' }, { at: 3.94, en: 'a true gentleman, to keep Chu out of the north.', zh: '一位真正的君子，把楚国挡在北方之外。' }, { at: 7.38, en: 'Me!', zh: '那就是我！' }] },
  { id: 'ep4-sorrel-cheer', who: 'sorrelHost', start: E.CHEER, en: 'Sorrel! Sorrel!', zh: '宋公！宋公！' },
];
