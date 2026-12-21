// The arm-gestures test of the body-acting skill (film/guides/BODY_ACTING.md, "Arm gestures"; round 09). The user,
// 2026-12-08: "current arm movement in the movie are often weird and stiff. Create a new theater model test ... focus on
// all kinds of arm movement in a movie, such as pick a cup to drink, wave, put hand on other person's shoulder for
// encouragement, punch, pointing to objects, reaching for objects, throw objects, praying, hands on head because of
// fear, etc ... Make sure the arm movements used proper rig and the movements are natural".
//
// Twelve short acts round a camp table, three people, no weapons. Every arm move is a gesture of
// src/cinema/cineGesture.js (the hand's path solved onto the rig's arm IK, an elbow pole and a wrist turn on every
// frame, the trunk and the head taking their share); the scenes, the things and the lenses are in armActingMoves.js,
// which film/guides/tests/BODY_ACTING/study-arms.mjs plays on box figures without a browser.
//   I    the wave: a friendly one beside the head, a small one from the elbow in answer, a big one over the head from far
//   II   the point: at a far thing on a straight arm, thrust out again; at a near thing on a bent one
//   III  the hand over the eyes, looking far
//   IV   the reach, the pick-up, the thing handed over and taken, the thing set down
//   V    the cup: taken, lifted level, tipped with the head, lowered, the mouth wiped with the other hand, set down
//   VI   the toss underarm and the catch in two hands
//   VII  the overarm throw, from the side and again from the front
//   VIII the punch: a guard, a jab, a cross
//   IX   the hands over the head in fear
//   X    the hand on the shoulder, and two pats
//   XI   the prayer: one, then three, no two together
//   XII  the fist raised: three, no two together
const ACTS = [['wave', 5.5], ['point', 5.0], ['shade', 3.5], ['bread', 4.8], ['cup', 5.5], ['toss', 3.0], ['throw', 4.2], ['punch', 3.2], ['fear', 3.8], ['comfort', 5.0], ['pray', 6.2], ['cheer', 3.2]];
/** When each act starts (s), and the film's end. */
export const T = (() => { const at = {}; let t = 0; for (const [k, len] of ACTS) { at[k] = +t.toFixed(3); t += len; } at.end = +t.toFixed(3); return at; })();
/** The cuts inside the acts, seconds after the act's start (armActingMoves.js places the shots by these). */
export const CUTS = { wave: [3.05], point: [2.7], bread: [1.75], cup: [1.45, 3.05], throw: [1.95], punch: [1.15], comfort: [1.9], pray: [2.5] };

export const ARM_ACTING_STORY = {
  id: 'skilltest-arm-acting',
  title: '手势',
  englishTitle: 'ARMS THAT ACT',
  tagline: 'Wave · Point · Reach · Drink · Throw · Punch · Comfort · Pray',
  brand: 'BLOCKYLAND PICTURES  ·  BODY ACTING SKILL TEST  ·  ARM GESTURES',
  duration: T.end,
  fps: 30,
  posterTime: T.comfort + 2.9,
  noTitle: true,
  noEndCard: true,
  audioDir: null,
  lens: { fstop: 3.2 },
  lines: [],
  labels: [
    { from: T.wave + .1, to: T.wave + CUTS.wave[0] - .05, text: 'I · The wave: the upper arm goes out and stays, the forearm swings from the elbow, the hand trails it; the answer is a small one from the elbow · wave()' },
    { from: T.wave + CUTS.wave[0] + .05, to: T.point - .05, text: 'I · From far: the same wave over the head, bigger and slower; the trunk rocks a frame behind the arm · wave({ high: 1.6 })' },
    { from: T.point + .1, to: T.point + CUTS.point[0] - .05, text: 'II · The point: the head goes first, the arm folds up and runs out straight on the line from the shoulder to the thing; held; thrust out again · point({ jab })' },
    { from: T.point + CUTS.point[0] + .05, to: T.shade - .05, text: 'II · A near thing is pointed at on a bent arm: the hand stops short and the forearm lies on the line to the thing · point({ extend: .72 })' },
    { from: T.shade + .1, to: T.bread - .05, text: 'III · A hand over the eyes: flat at the brow, the elbow out and up, the head turning under it · shade()' },
    { from: T.bread + .1, to: T.bread + CUTS.bread[0] - .05, text: 'IV · The reach: eyes, then the trunk, then the hand over the thing from above; it waits on it 5 frames, then brings it to a carry · pickUp()' },
    { from: T.bread + CUTS.bread[0] + .05, to: T.cup - .05, text: 'IV · Handed over: held out and waited with; the other hand comes beside it, both hold it 5 frames; then it is set down · give(), take(), putDown()' },
    { from: T.cup + .1, to: T.cup + CUTS.cup[0] - .05, text: 'V · The cup: taken by its handle, lifted straight up off the table first · drink()' },
    { from: T.cup + CUTS.cup[0] + .05, to: T.cup + CUTS.cup[1] - .05, text: 'V · It stays level all the way up (the wrist does that); the head comes down to meet it, then cup and head tip back together' },
    { from: T.cup + CUTS.cup[1] + .05, to: T.toss - .05, text: 'V · Lowered level and held; the other hand wipes the mouth; set down where it stood, slowly · wipe()' },
    { from: T.toss + .1, to: T.throw - .05, text: 'VI · A toss underarm: back past the hip, forward, let go at the waist; the catch: both hands up before it comes, then giving with it · toss(), catchIt(), flight()' },
    { from: T.throw + .1, to: T.throw + CUTS.throw[0] - .05, text: 'VII · The throw: the trunk turns away and the hand goes back behind the ear; hips, trunk, elbow, hand, in that order; let go at full reach; the arm goes on down across the body · throwOver()' },
    { from: T.throw + CUTS.throw[0] + .05, to: T.punch - .05, text: 'VII · Again, from the front: the weight on the back foot with the wind-up, on the front foot with the throw; the other arm points, then is pulled in' },
    { from: T.punch + .1, to: T.punch + CUTS.punch[0] - .05, text: 'VIII · The punch: a guard, both fists by the jaw, the elbows in; a jab from the front hand: drawn in 2 frames, out in 3, on the bale 2, back in 5 · punch({ jab })' },
    { from: T.punch + CUTS.punch[0] + .05, to: T.fear - .05, text: 'VIII · The cross: the shoulder back 3 frames, out straight in 4 with the hip behind it, on the bale 2, back to the guard in 5' },
    { from: T.fear + .1, to: T.comfort - .05, text: 'IX · Fear: the shoulders jump first, the hands fly up the front in 7 frames and clutch the head, the elbows in beside the face; it trembles; a look out; slowly down · cower()' },
    { from: T.comfort + .1, to: T.comfort + CUTS.comfort[0] - .05, text: 'X · A hand on a shoulder: it comes over from above and lands softly, palm down, in 17 frames; the shoulder dips under it · handOn(), pressed()' },
    { from: T.comfort + CUTS.comfort[0] + .05, to: T.pray - .05, text: 'X · It stays on the shoulder wherever the shoulder goes; two pats, a hand\'s thickness each; then it lifts off and goes home' },
    { from: T.pray + .1, to: T.pray + CUTS.pray[0] - .05, text: 'XI · Prayer: both hands up the front, palms flat together before the breastbone, the left a frame and a half behind; then the head bows · pray()' },
    { from: T.pray + CUTS.pray[0] + .05, to: T.cheer - .05, text: 'XI · Three people, three starts; held with the breath; the head comes up first, then the hands part' },
    { from: T.cheer + .1, to: T.end - .1, text: 'XII · A fist over the head: drawn in by the shoulder, driven up straight in 4 frames, the shoulder carried up with it, pumped twice, brought down folded · cheer()' },
  ],
  moral: '',
};
