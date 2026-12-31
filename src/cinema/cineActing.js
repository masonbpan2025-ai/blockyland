// Body acting for film figures (film/guides/BODY_ACTING.md): the layer between the rig (ironFigure.js: joints) and the
// scene. The rig bends what it is told to; cineGait.js walks a body along a path; this module makes a body ACT:
//
//   POSES            strong, asymmetric key poses in joint angles, each with a line of action; mirrorPose, blendPose
//   resolve          a pose's stance (where the feet stand, where the hips hang over them) solved onto the legs, so
//                    both feet stay on the ground in every pose and through every blend; twoHand puts the second hand
//                    on the weapon's hilt
//   aimArm           for writing a pose: the arm keys that put a fist where it is wanted with the blade (and its flat)
//                    pointing where it is wanted, instead of angles typed by eye
//   reach, pointArm, thrustArm, cockArm, carryArm, armOf   an arm that reaches: the fist from the shoulder, the elbow
//                    from how far (straight at full reach, folded near), the blade along the forearm; REACHES is the
//                    library's arms written that way (round 04: "the elbow is always bent at the same degree")
//   act              the timing engine: beats of anticipation -> top -> strike -> hold -> settle, at the reference's
//                    frame counts, with overshoot, a hold that goes on living (sink, breath, life), and overlap (hips
//                    lead, the weapon hand arrives on the beat, the head follows after)
//   landing, leap    a ballistic fall or jump, contact, squash, a low skid, a rise that turns on one foot into a pose
//   idle, lineup     seeded idles: no two figures of a line-up stand alike, at one height, or move in step
//   runStyle, groupRun   on top of cineGait: lean by speed, the weapon carried, each runner at its own phase
//   follow           a cape (or anything hinged on the body, in one piece or in lengths) that lags the body and swings on
//   createDust       the puff under a landing and along a skid
//   measure, auditActing, strikeProfile   what a viewer would measure (lean, knee bend, stance, hips; the frames of a
//                    blow), and the check a film runs
//
// Everything is a pure function of the film clock, like the rest of the director: a frame can be asked for in any
// order. Frame counts are at 30 fps (FPS), the reference's rate; they are converted to seconds, so a film at 24 fps
// plays the same durations.
//
// Counted on outputs/references/pillager-invasion (NOTES.md shots 16, 18, 19, 23), every frame at 30 fps (frame =
// seconds x 30; the tables are in film/guides/BODY_ACTING.md section 1):
//   shot 19  two-handed raise 1180-1188 = 8-9 frames, held high 5 (1188-1192, still drifting back), strike 1193-1195 =
//            3 frames with the body a frame ahead of the weapon, pose held 10, then the next move
//   shot 18  16 frames in the air (1134-1150): arms flung wide in 4, up over the head in 3, held 5-6 while the body
//            arches and hangs, the slam 1147-1150 = 4 frames
//   shot 16  dip 1039-1041 = 3 frames, the sword up in 4-5, the free arm opens 5 frames after it, then held 7-8 with
//            the sword still tipping back
//   shot 23  fall 7 frames, contact 1328, lowest 1-2 frames later with the head at about half its standing height, low
//            to frame 10, rise turning more than half a turn in 6-7 frames, weapon whip 4 frames, pose held over a second
import * as T from 'three';
import { heldClashes } from './cineBodies.js';
import { framing } from './cineFraming.js';

export const FPS = 30;
/** The reference's beat, in frames at 30 fps. */
export const TIMING = { anticipation: 9, top: 5, strike: 3, hold: 12, settle: 8 };
/**
 * (2026-11-27) The two tempos of an action. showcase: the reference trailer's beat (TIMING: a held anticipation, a strike of 3, a
 * pose held 12), for the one blow a scene is about. exchange: a blow inside a run of blows, as the two sword-fight references play
 * them (herobrine-revenge 1:57.2-1:58.5, herobrine-vs-steve 1:03.4-1:04.0: wind-up 2-4 frames, strike 2-3, NO hold; the next blow's
 * wind-up starts on the frame after the contact). A beat asks for one with tempo: 'exchange'; chain() strings them.
 */
export const TEMPO = { exchange: { anticipation: 3, top: 0, strike: 3, hold: 0, settle: 0 }, showcase: TIMING };
/** The leads for a body that swings something (swing(), chain()): none but the head's. A swing's own key poses already put the trunk and the step ahead of the arm (`mid`: the trunk two thirds turned and the foot nearly down while the arm is 55 degrees short), so every part is read ON the beat and the contact is the pose swing() solved, on the frame the beat says. (LEAD's 1.5 frames spread a strike of three frames over five, land the arm 0.6 of a frame early and, with a follow-through, have the trunk a quarter of the way into it on the contact frame: the blade's middle 20-55 cm from where it was stood.) */
export const SWING_LEAD = { root: 0, torso: 0, arm: 0, fore: 0, wrist: 0, head: -1 };
/** How many frames each part of the body leads the weapon hand in a beat (< 0: it follows after). */
export const LEAD = { root: 1.5, torso: 1.2, arm: .6, fore: .3, wrist: 0, head: -1.5 };
/** After a landing everything follows the legs. */
export const LAG_AFTER_LEGS = { root: 0, torso: -1, arm: -2, fore: -2.5, wrist: -3, head: -2 };

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const smooth = k => { k = clamp(k); return k * k * (3 - 2 * k); };
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
/** A hash in 0..1 from a seed and an index: the same seed always gives the same performance. */
export const rnd = (seed, i = 0) => { let h = Math.imul((seed * 2654435761) ^ (i * 40503 + 0x9e3779b9), 2246822519); h ^= h >>> 13; h = Math.imul(h, 3266489917); h ^= h >>> 16; return (h >>> 0) / 4294967296; };

// ------------------------------------------------------------------ poses
// Rig keys (ironFigure.js) plus the stance, in shares of the figure's standing height H so a child and a giant stand
// alike:   footL, footR: [right, forward, lift]   where each sole stands, from the figure's mark (right > 0)
//          hips: [right, forward, drop]           where the hips hang over the feet; drop is a share of the standing
//                                                 hip height (0 standing, 0.5 a deep crouch)
// All poses are for a right-handed figure (the weapon in handR); mirrorPose gives the left-handed one.
// Signs: lean > 0 bows forward; twist/turn > 0 bring the right shoulder forward; tilt/headRoll > 0 tip to the figure's
// left; headYaw > 0 looks left; headPitch > 0 looks up; arm [x, z]: x > 0 forward and up, z > 0 swings the right arm
// out (< 0 the left); wrist [x]: 0 lays a +Y blade back along the forearm, -1.57 points it ahead of the palm, -3.14
// continues the arm.
const st = (footL, footR, hips) => ({ footL, footR, hips });
export const POSES = {
  // ---------------------------------------------------------------- standing (a line-up, a rank, waiting for a beat)
  // a shallow S: the weight on the right leg, the right hip out, the shoulders tipped back over it, the head the other
  // way; the weapon arm hanging long (an arm that waits hangs: 20 degrees at the elbow, not 100), the point low ahead
  // of the toes, the left fist on the hip
  heroStand: { ...st([-.13, .09, 0], [.08, -.03, 0], [.045, .005, .05]), lean: -.06, twist: .2, tilt: -.1, headRoll: .12, headYaw: -.24, headPitch: .06,
    armR: [-.22, .52], elbowR: .35, wristR: [-2.58, 0, -.5], armL: [-.3, -.62], elbowL: 1.5 },
  // the weight on the left leg, the right foot resting ahead, the chest sunk, arms loose and unequal
  restStand: { ...st([-.08, -.03, 0], [.15, .09, 0], [-.045, 0, .05]), lean: .08, spine: .06, twist: -.18, tilt: .09, headRoll: -.1, headYaw: .2, headPitch: -.04,
    armR: [.23, -.01], elbowR: .45, wristR: [-2.49, 0, .07], armL: [-.1, -.1], elbowL: .25 },
  // the weapon laid back on the right shoulder (out past the head, never behind it), the left fist on the hip, feet wide
  shoulderArms: { ...st([-.17, .03, 0], [.16, -.03, 0], [.03, 0, .07]), lean: -.08, twist: .1, tilt: -.06, headRoll: -.07, headYaw: .26, headPitch: .08,
    armR: [.23, .36, .04], elbowR: 2.42, wristR: [-1.69, .42, -.3], armL: [-.25, -.6], elbowL: 1.5 },
  // leaning on a weapon stood point-down in front, both hands on it, one knee slack
  leanOnWeapon: { ...st([-.13, -.04, 0], [.1, .1, 0], [-.04, .02, .08]), lean: .26, spine: .12, twist: -.12, tilt: .06, headRoll: .08, headYaw: -.16, headPitch: .18,
    armR: [-.13, -.85, .33], elbowR: 2.06, wristR: [-3.3, .64, -.9], twoHand: 1 },
  // arms folded across the chest (empty hands), the weight back on the left heel
  armsFolded: { ...st([-.1, -.03, 0], [.13, .06, 0], [-.05, -.012, .04]), lean: -.09, twist: -.12, tilt: .06, headRoll: .1, headYaw: -.12, headPitch: .06,
    armR: [.5, -.55], elbowR: 1.75, wristR: [-1.6, 0, 0], armL: [.42, .5], elbowL: 1.9 },
  // low on bent legs behind the leading (left) hand: a bow, a crossbow, a scout watching; the right hand by the knee
  crouchReady: { ...st([-.17, .14, 0], [.16, -.17, 0], [.01, .01, .5]), lean: .46, spine: .14, twist: -.36, tilt: .05, headPitch: .34, headYaw: .3, headRoll: -.06,
    armL: [1.63, -.33, -.09], elbowL: .83, wristL: [-1.97, -.06, .2], armR: [-.31, .14, -.36], elbowR: 1.61, wristR: [-1.98, 0, .03] },
  // a heavy body leaning in over its own feet: wide, the chest forward, the chin up, the arms hanging apart and ahead
  hunch: { ...st([-.2, .04, 0], [.2, -.04, 0], [.012, .03, .11]), lean: .34, spine: .18, twist: .08, tilt: .05, headPitch: .42, headRoll: -.08, headYaw: -.1,
    armR: [.65, .27], elbowR: .4, wristR: [-2.62, 0, -.13], armL: [.5, -.4], elbowL: .55 },
  // side-on behind a levelled blade: the right foot and shoulder lead, the point at someone's throat on a straight arm,
  // the left hand back and folded (a fencer's back arm: it opens for balance when the blade is drawn back, thrustWind)
  challenge: { ...st([-.18, -.14, 0], [.13, .15, 0], [-.015, 0, .1]), lean: .05, twist: .62, tilt: .05, headYaw: -.52, headPitch: .03, headRoll: .06,
    armR: [1.57, .66], elbowR: .09, wristR: [-3.14, 0, 0], armL: [-.5, -.5], elbowL: 1.25 },
  // a fighting stance: the left foot and shoulder lead, knees bent, the weapon cocked at the right hip
  ready: { ...st([-.16, .13, 0], [.16, -.14, 0], [0, .01, .15]), lean: .16, twist: -.36, tilt: .04, headYaw: .32, headPitch: .05,
    armR: [-.59, .32, -.3], elbowR: 1.96, wristR: [-2.15, .02, -.07], armL: [.62, -.34], elbowL: 1.0 },
  // ---------------------------------------------------------------- an order
  // hunched over the troops before the order: a C curve forward, the head down and tipped, the free hand reaching down
  commandSlouch: { ...st([-.2, .07, 0], [.17, -.06, 0], [.02, .035, .14]), lean: .46, spine: .2, twist: -.2, tilt: -.09, headPitch: -.05, headRoll: .14, headYaw: .18,
    armR: [.15, .62], elbowR: .81, wristR: [-4.43, 0, -.23], armL: [.75, -.3], elbowL: .5 },
  // the weapon drawn down and back before it goes up (the dip of the anticipation)
  commandDip: { ...st([-.2, .07, 0], [.17, -.06, 0], [.04, .03, .22]), lean: .54, spine: .24, twist: -.42, tilt: -.12, headPitch: .02, headRoll: .12, headYaw: .22,
    armR: [.09, .83], elbowR: .7, wristR: [-4.23, 0, -.05], armL: [.9, -.36], elbowL: .8 },
  // the order: a reverse C: the chest open to the sky, the weapon at the sky on a STRAIGHT arm carried out through the
  // side and up (the user's note, round 04; the reference's arm is straight from frame 1041 to 1056), the free arm
  // flung out wide and straight
  commandRaise: { ...st([-.2, .07, 0], [.17, -.06, 0], [-.03, -.025, .03]), lean: -.2, spine: -.1, twist: .26, tilt: .1, headPitch: .26, headRoll: -.12, headYaw: -.14,
    armR: [-.09, 2.69], elbowR: .09, wristR: [-2.7, 1.01, -.45], shrugR: .08, armL: [1.26, -1.03], elbowL: .35 },
  // the weapon levelled at the enemy: the whole body on the line from the back heel to the point
  commandPoint: { ...st([-.21, -.13, 0], [.16, .17, 0], [.02, .06, .14]), lean: .24, twist: .46, tilt: .04, headPitch: .12, headYaw: -.26,
    armR: [1.85, .47], elbowR: .09, wristR: [-3.14, 0, 0], armL: [-.6, -.55], elbowL: .75 },
  // a soldier gathering himself before a cheer
  cheerWind: { ...st([-.14, .04, 0], [.13, -.04, 0], [0, .015, .2]), lean: .2, spine: .08, twist: -.16, headPitch: .16,
    armR: [-.85, .38, -.6], elbowR: 1.15, wristR: [-2.22, .01, -.51], armL: [.25, -.22], elbowL: .7 },
  // answering the order: the weapon punched up, the body stretched after it, the free fist cocked
  cheer: { ...st([-.14, .04, 0], [.13, -.04, 0], [0, 0, .015]), lean: -.13, spine: -.07, twist: .12, tilt: .05, headPitch: .3, headRoll: -.06,
    armR: [2.85, .25], elbowR: .09, wristR: [-3.3, 1.25, .15], shrugR: .07, armL: [.3, -.46], elbowL: 1.5 },
  // ---------------------------------------------------------------- blows
  // the top of an overhead raise, as the reference's is (shot 19, frame 1191 with a ruler): two straight arms, one from
  // each shoulder, the hands a third of the body's height apart on a weapon that lies LEVEL across the top of the pose
  // (the broad face up: a bar), the head bowed between the arms, the chest 15 degrees back over a stance half the
  // body's height wide. The fists' centres are 0.1 of the body's height above the top of the head (the reference:
  // 0.085), with the shoulders carried up 0.1 m (liftR, liftL). Two fists on one hilt over the middle of the head, which
  // this pose was until round 03, make one dark column in which no arm is a line of its own, and need 0.2 m of lift.
  // The second hand carries the blade a third of the body's height along it (grip2: a palm under the forte)
  overheadWind: { ...st([-.2, .17, 0], [.2, -.2, 0], [.01, -.05, .1]), lean: -.26, spine: -.1, twist: -.1, tilt: .04, headPitch: -.32, headRoll: .04, headYaw: -.06,
    armR: [2.35, .11, .7], elbowR: .03, wristR: [-2.3, .7, .89], shrugR: .09, liftR: .1, shrugL: .09, liftL: .1, twoHand: 1, grip2: [.34, .045] },
  // where the raise arrives, 5 frames before the strike: the same arms, the weapon swung 47 degrees back of level
  // across. A beat with wind: overheadLift, topTo: overheadWind turns the blade through the frames of the top (the
  // reference's shaft swings 35 degrees in them) while the fists stay overhead
  overheadLift: { ...st([-.2, .17, 0], [.2, -.2, 0], [.01, -.05, .08]), lean: -.22, spine: -.08, twist: -.2, tilt: .04, headPitch: -.28, headRoll: .04, headYaw: -.06,
    armR: [2.35, .11, .55], elbowR: .05, wristR: [-1.54, 1.2, .18], shrugR: .09, liftR: .1, shrugL: .09, liftL: .12, twoHand: 1, grip2: [.34, .04] },
  // the chop landed: folded forward over a deep front knee, the arms long, the weapon ahead and down
  overheadHit: { ...st([-.17, .24, 0], [.17, -.24, 0], [0, .03, .27]), lean: .42, spine: .18, twist: .1, headPitch: .34,
    armR: [1.88, -.34], elbowR: .2, wristR: [-3.15, 0, -.44], twoHand: 1 },
  // the weapon drawn back for a thrust, the left hand out for balance, the weight on the back leg
  thrustWind: { ...st([-.16, .11, 0], [.16, -.15, 0], [.01, -.04, .19]), lean: .1, twist: -.66, tilt: .05, headYaw: .5, headPitch: .05,
    armR: [-.61, .65, -.27], elbowR: 2.17, wristR: [-2.44, -.15, .25], armL: [1.05, -.2], elbowL: .22 },
  // a thrust: the right foot and arm driven out on one line from the back heel, the elbow straight and the blade
  // continuing the forearm (round 04: it ended at 65 degrees with the blade turned by the wrist)
  lunge: { ...st([-.15, -.22, 0], [.1, .27, 0], [0, .07, .25]), lean: .38, twist: .56, tilt: .03, headYaw: -.34, headPitch: .16,
    armR: [1.9, .57], elbowR: .09, wristR: [-3.14, 0, 0], armL: [-.75, -.92], elbowL: .35 },
  // (2026-11-27) the deep lunge of the sword references (HR 2:02.533, 1:57.400): the front knee folded, the rear leg straight far behind, the
  // trunk pitched 30 degrees, the head at 0.5-0.6 of standing. As wide as legs 0.35 of the body's height allow (BODY_ACTING.md "Level and width")
  deepLunge: { ...st([-.15, -.33, 0], [.1, .29, 0], [0, .09, .36]), lean: .56, twist: .5, tilt: .03, headYaw: -.3, headPitch: .34,
    armR: [1.75, .5], elbowR: .09, wristR: [-3.14, 0, 0], armL: [-.8, -.9], elbowL: .3 },
  // a heavy's slam: the weapon cocked up behind the head in both hands, the chest thrown open (in the air or standing)
  slamWind: { ...st([-.21, .09, 0], [.21, -.11, 0], [0, -.04, .1]), lean: -.3, spine: -.2, tilt: .05, headPitch: .2, headRoll: .26, headYaw: -.1,
    armR: [1.98, -.38, .22], elbowR: .89, wristR: [-1.97, -.07, .22], shrugR: .09, liftR: .2, shrugL: .09, liftL: .2, twoHand: 1 },
  // ... and driven down into the ground ahead: a deep wide squat, the back rounded over it
  slamHit: { ...st([-.25, .13, 0], [.24, -.11, 0], [0, .07, .44]), lean: .5, spine: .28, tilt: -.04, headPitch: .4,
    armR: [1.08, -.62], elbowR: .2, wristR: [-2.2, 0, -.27], twoHand: 1 },
  // the weapon wound back across the body before a whip round
  whipWind: { ...st([-.21, .07, 0], [.2, -.07, 0], [-.05, 0, .24]), lean: .28, twist: -.8, tilt: .1, headYaw: .56, headPitch: .05,
    armR: [-1.05, 1.38, .06], elbowR: 1.01, wristR: [-3.3, -.9, .71], armL: [.8, -.44], elbowL: 1.0 },
  // the pose it ends in: wide on bent knees, the body tipped over the right leg, the weapon up and out on a long arm,
  // the left fist punched out at the chest, the head tipped back the other way
  heroPose: { ...st([-.245, .07, 0], [.225, -.06, 0], [.07, 0, .15]), lean: -.08, twist: .34, tilt: -.16, headRoll: .16, headYaw: -.3, headPitch: .08,
    armR: [.4, 2.57], elbowR: .09, wristR: [-2.89, .88, -.29], shrugR: .05, armL: [1.08, -.21, .11], elbowL: .92, wristL: [-2, 0, 0] },
  // ---------------------------------------------------------------- taking a blow
  // struck from the front: bent back from the hips, the head whipped back, the arms flung ahead of the body
  recoil: { ...st([-.13, .11, 0], [.15, -.22, 0], [0, -.1, .14]), lean: -.42, spine: -.22, twist: -.22, tilt: .07, headPitch: .4, headRoll: .12,
    armR: [.9, .66], elbowR: .22, wristR: [-1.6, 0, 0], armL: [1.1, -.62], elbowL: .28 },
  // behind a shield: the left side leads, crouched, the head tucked behind the rim, the weapon low and back
  shieldBrace: { ...st([-.13, .21, 0], [.15, -.22, 0], [0, .02, .29]), lean: .2, spine: .1, twist: -.46, tilt: .04, headYaw: .38, headPitch: .05,
    armL: [1.15, -.2], elbowL: 1.15, wristL: [-.72, .22, -.18], armR: [-.36, .32], elbowR: .9, wristR: [-1.25, 0, 0] },
  // a shield thrown up over the head to catch a blow from above
  shieldHigh: { ...st([-.14, .17, 0], [.15, -.19, 0], [0, 0, .22]), lean: .1, twist: -.32, headPitch: .3, headYaw: .22,
    armL: [1.9, -.12], elbowL: 1.05, wristL: [-1.25, .2, -.18], armR: [-.32, .32], elbowR: .8, wristR: [-1.25, 0, 0] },
  // ... and driven down under it: on the back knee, the shield still overhead
  shieldCrush: { ...st([-.14, .2, 0], [.15, -.22, 0], [0, -.04, .52]), lean: .36, spine: .22, twist: -.3, headPitch: -.12, headYaw: .2, tilt: .08,
    armL: [1.55, -.12], elbowL: 1.5, wristL: [-1.1, .2, -.18], armR: [-.55, .44], elbowR: .7, wristR: [-1.42, 0, 0] },
  // ---------------------------------------------------------------- story poses
  // looking up at something in the sky: the spine arched back, the head back, one hand rising to shade the eyes
  lookUp: { ...st([-.12, .03, 0], [.13, -.05, 0], [.03, -.025, .03]), lean: -.18, spine: -.14, twist: .1, tilt: -.04, headPitch: .6, headYaw: .16, headRoll: .06,
    armR: [-.12, .2], elbowR: .3, wristR: [-2.5, 0, .1], armL: [1.9, -.5], elbowL: 1.5 },
  // down on the right knee beside someone, the left hand reaching to them, the right on the left knee
  kneelBeside: { ...st([-.13, .16, 0], [.1, -.18, 0], [0, 0, .5]), lean: .3, spine: .12, twist: .18, tilt: .06, headPitch: -.34, headYaw: .24, headRoll: .07,
    armL: [.95, -.12], elbowL: .6, armR: [.55, -.2], elbowR: 1.1, wristR: [-1.9, 0, 0] },
  // ---------------------------------------------------------------- on the ground, low
  // the landing: a ball: the chest folded 60 degrees over the thighs, the chin on the chest (the top of the head to
  // the lens), the knees past 100 degrees, the weapon arm thrown back. The head is at half its standing height; the
  // hips are as low as boots that cannot bend at the ankle allow (0.45 of standing)
  crouchLand: { ...st([-.17, .1, 0], [.17, -.12, 0], [0, .02, .62]), lean: .62, spine: .42, twist: -.3, tilt: .06, headPitch: -.5, headYaw: .12,
    armL: [.9, -.3], elbowL: .5, armR: [-.71, .84], elbowR: .45, wristR: [-3.97, 0, 0] },
  // the skid out of it: lower and wider, turned further, the eyes coming up
  slideLow: { ...st([-.21, .22, 0], [.19, -.16, 0], [-.015, -.02, .63]), lean: .62, spine: .4, twist: -.5, tilt: .1, headPitch: .02, headYaw: .3, headRoll: .1,
    armL: [.8, -.4], elbowL: .4, armR: [-.89, 1.13], elbowR: .45, wristR: [-3.82, 0, .1] },
  // the crouch a leap starts from
  takeOff: { ...st([-.12, .1, 0], [.13, -.14, 0], [0, .05, .32]), lean: .52, spine: .16, headPitch: .3,
    armL: [-.75, -.32], elbowL: .5, armR: [-.6, .32, -.3], elbowR: 1.96, wristR: [-2.15, 0, -.07] },
  // ---------------------------------------------------------------- in the air: bare leg angles, no stance
  // falling: an X with no two limbs alike, spread in the body's own plane so a lens square to the chest or the back
  // sees all of it (the reference, shot 23: arms 150 degrees apart and unequal, legs 60 degrees apart, the body rolled
  // 30 degrees in the picture: landing()'s roll). One arm 45 degrees above level, the other 18 below; the legs 61
  // degrees apart with the knees under 30. Until round 03 the arms were level and the legs spread fore and aft with
  // bent knees: from the lens it was a T
  fall: { legL: .12, kneeL: .35, legLz: -.6, legR: -.1, kneeR: .45, legRz: .46, lean: -.1, twist: -.1, tilt: .1, headPitch: -.3, headYaw: .1,
    armL: [.4, -2.35], elbowL: .25, armR: [-.2, 1.26], elbowR: .35, wristR: [-2.9, -.5, .6] },
  // at the top of a leap: the front knee driven up, the back leg folded behind
  leapTuck: { legL: 1.15, kneeL: 1.5, legLz: -.1, legR: -.55, kneeR: 1.05, legRz: .12, lean: .12, twist: .1, headPitch: .1,
    armL: [1.2, -.6], elbowL: .8, armR: [-.5, .5], elbowR: .7, wristR: [-1.8, 0, 0] },
  // hanging at the top of a leap with a blow cocked: the back arched, both heels kicked up behind
  leapArch: { legL: -.25, kneeL: 1.25, legLz: -.2, legR: -.55, kneeR: 1.6, legRz: .24, lean: -.2, spine: -.16, headPitch: .2,
    armL: [1.2, -.6], elbowL: .8, armR: [-.5, .5], elbowR: .7, wristR: [-1.8, 0, 0] },
  // the frame of contact: the legs already taking the weight (knees 40 degrees: the reference's contact frame, 1328,
  // is bent; a body that touches down on straight legs is a doll set on the ground for a frame)
  reach: { legL: .55, kneeL: .7, legLz: -.2, legR: -.1, kneeR: .72, legRz: .2, lean: .22, headPitch: -.12,
    armL: [1.2, -.9], elbowL: .4, armR: [-1.0, 1.1], elbowR: .7, wristR: [-3.1, -.7, .75] },
  // a sprint's stride as bare leg angles: what a running leap takes off from
  runStride: { legL: .95, kneeL: .5, legR: -.7, kneeR: 1.25, lean: .5, twist: .15, headPitch: .3,
    armL: [-.7, -.14], elbowL: 1.4, armR: [.9, .14], elbowR: 1.5, wristR: [-1.8, 0, 0] },
};
/** Standing poses with the weight on one leg (armsFolded is for empty hands). */
export const STANDS = ['heroStand', 'restStand', 'shoulderArms', 'leanOnWeapon'];
/** Poses for a line-up, in an order that puts different heights and outlines side by side: tall, low, tall, wide... */
export const LINEUP = ['heroStand', 'crouchReady', 'shoulderArms', 'hunch', 'restStand', 'challenge', 'leanOnWeapon'];

const SWAP = k => k.replace(/([a-z])([LR])(z?)$/, (_, a, s, z) => a + (s === 'L' ? 'R' : 'L') + z);
/** The same pose for the other hand: sides swapped, every sideways turn reversed. */
export function mirrorPose(p) {
  const o = {};
  for (const [k, v] of Object.entries(p)) {
    if (k === 'turn' || k === 'twist' || k === 'tilt' || k === 'headRoll' || k === 'headYaw' || k === 'roll') o[k] = -v;
    else if (k === 'hips') o[k] = [-v[0], v[1], v[2]];
    else if (/^foot[LR]$/.test(k)) o[SWAP(k)] = [-v[0], v[1], v[2]];
    else if (/^arm[LR]$/.test(k)) o[SWAP(k)] = [v[0], -v[1], ...(v.length > 2 ? [-v[2]] : [])];
    else if (/^wrist[LR]$/.test(k)) o[SWAP(k)] = Array.isArray(v) ? [v[0], -(v[1] ?? 0), -(v[2] ?? 0), ...v.slice(3)] : v;
    else if (/^leg[LR]z$/.test(k)) o[SWAP(k)] = -v;
    else if (/[a-z][LR]$/.test(k)) o[SWAP(k)] = v;
    else o[k] = v;
  }
  return o;
}

const HOLDS = /^(wrist|ik|pole|free)/; // keys that keep the other pose's value when one side has none
/** Where the second hand holds a weapon when a pose does not say (grip2): a fist below the first, on the hilt. */
const GRIP2 = [-.065, 0];
const hasStance = p => !!(p.footL || p.footR || p.hips);
const hasLegs = p => p.legL !== undefined || p.legR !== undefined;
// How far a pose's own wrist has taken the hand over from the carry (ironFigure.js carryHeld): 0 none, 1 the whole wrist. Between a
// pose with a wrist and one without, the wrist is the one's that has it, and the share goes with it as a fourth number: [x, y, z, share].
// It counts only on a figure that asks for it (fig.userData.handOver); a wrist of three numbers is a whole one, as ever.
const shareOf = w => (w === undefined ? 0 : Array.isArray(w) && w.length > 3 ? w[3] : 1);
const withShare = (w, share) => { const s = Math.max(0, Math.min(1, share)); return s >= 1 ? (Array.isArray(w) && w.length > 3 ? w.slice(0, 3) : w) : Array.isArray(w) ? [w[0] ?? 0, w[1] ?? 0, w[2] ?? 0, s] : [w, 0, 0, s]; };
const WRIST = /^wrist[LR]$/;
function mixKey(key, x, y, k) {
  if (x === undefined && y === undefined) return undefined;
  if (WRIST.test(key)) {
    const share = lerp(shareOf(x), shareOf(y), k); if (x === undefined || y === undefined) return withShare(x ?? y, share);
    if (x.length > 3 || y.length > 3) return withShare(Array.isArray(x) || Array.isArray(y) ? [0, 1, 2].map(i => lerp((Array.isArray(x) ? x[i] : i ? 0 : x) ?? 0, (Array.isArray(y) ? y[i] : i ? 0 : y) ?? 0, k)) : lerp(x, y, k), share);
  }
  if (key === 'grip2') { const X = x ?? GRIP2, Y = y ?? GRIP2; return [lerp(X[0], Y[0], k), lerp(X[1] ?? 0, Y[1] ?? 0, k)]; } // (a pose without one holds the hilt, a fist below the first)
  if (HOLDS.test(key) && (x === undefined || y === undefined)) return x ?? y;
  if (Array.isArray(x) || Array.isArray(y)) {
    const n = Math.max(x?.length ?? 0, y?.length ?? 0), out = [];
    for (let i = 0; i < n; i++) out.push(lerp(x?.[i] ?? 0, y?.[i] ?? 0, k));
    return out;
  }
  if (typeof x === 'number' || typeof y === 'number') return lerp(x ?? 0, y ?? 0, k);
  return k < .5 ? x ?? y : y ?? x;
}
// (round 06) a shoulder or a wrist mixed as a TURN: the shortest one from the one pose's to the other's, in the joint's own
// frame. Mixed as numbers, the three angles of a rolled upper arm (an elbow folded out to the side) or of a wrist turned
// far carry the limb the long way round, or through the body, between two poses that look alike.
const _ta = new T.Quaternion(), _tb = new T.Quaternion(), _te = new T.Euler();
function turnKey(key, x, y, k) {
  const arm = key[0] === 'a', q = (v, o) => { const w = Array.isArray(v) ? v : [v ?? 0, 0, 0]; return arm ? o.setFromEuler(_te.set(w[0] ?? 0, w[2] ?? 0, w[1] ?? 0, 'XYZ')) : o.setFromEuler(_te.set(w[0] ?? 0, w[1] ?? 0, w[2] ?? 0, 'XYZ')); };
  const share = arm ? 1 : lerp(shareOf(x), shareOf(y), k);
  if (!arm && (x === undefined || y === undefined)) return withShare(x ?? y, share); // (a wrist only one pose poses is that pose's)
  q(x, _ta).slerp(q(y, _tb), k); _te.setFromQuaternion(_ta, 'XYZ');
  return arm ? [_te.x, _te.z, _te.y] : withShare([_te.x, _te.y, _te.z], share);
}
/**
 * Two poses mixed (k 0: a, 1: b; k may run past 1 for an overshoot). Stances are mixed as stances, so the feet stay
 * on the ground on the way; a stance mixed with a pose of bare leg angles (airborne) needs `fig` to solve it first.
 * turns: true (round 06) mixes the shoulders and the wrists as turns (the shortest way from one to the other) instead
 * of as numbers: what act()'s `swing` and `cock` use.
 */
export function blendPose(a, b, k, fig, turns = false) {
  if (k === 0) return { ...a };
  if (k === 1) return { ...b };
  if ((hasStance(a) && hasLegs(b)) || (hasLegs(a) && hasStance(b))) {
    if (!fig) throw new Error('blendPose: a stance mixed with bare leg angles needs the figure');
    a = hasStance(a) ? legsOf(fig, a) : a; b = hasStance(b) ? legsOf(fig, b) : b;
  } else if (hasStance(a) || hasStance(b)) {
    const base = hasStance(a) ? a : b, d = defaultStance(fig);
    a = { footL: base.footL ?? d.footL, footR: base.footR ?? d.footR, hips: [0, 0, 0], ...a };
    b = { footL: base.footL ?? d.footL, footR: base.footR ?? d.footR, hips: [0, 0, 0], ...b };
  }
  const out = {};
  for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) { const v = turns && /^(arm|wrist)[LR]$/.test(key) ? turnKey(key, a[key], b[key], k) : mixKey(key, a[key], b[key], k); if (v !== undefined) out[key] = v; }
  return out;
}
/** Pose `d` added onto `a` (numbers and lists add; anything else in d replaces), times w. */
export function addPose(a, d, w = 1) {
  const out = { ...a };
  for (const [k, v] of Object.entries(d)) {
    if (WRIST.test(k) && (out[k]?.length > 3 || v?.length > 3 || (out[k] === undefined && w < 1))) { const x = out[k], n = i => (Array.isArray(x) ? x[i] : i ? 0 : x) ?? 0, m = i => (Array.isArray(v) ? v[i] : i ? 0 : v) ?? 0; out[k] = withShare([0, 1, 2].map(i => n(i) + m(i) * w), x === undefined ? shareOf(v) * w : shareOf(x)); }
    else if (Array.isArray(v)) { const x = out[k] ?? []; out[k] = Array.from({ length: Math.max(x.length, v.length) }, (_, i) => (x[i] ?? 0) + (v[i] ?? 0) * w); }
    else if (typeof v === 'number') out[k] = (out[k] ?? 0) + v * w;
    else if (w > .5) out[k] = v;
  }
  return out;
}

// ------------------------------------------------------------------ the stance: feet on the ground
const dims = fig => {
  const L = fig?.legLen ?? .75, j = fig?.legJoint ?? .5, leg = fig?.spec?.leg, lw = leg?.size?.[0] ?? .24, ld = leg?.size?.[2] ?? .24, foot = leg?.foot?.size;
  // the boot at the end of the shin (ironFigure.js makeFigure): how far its sole reaches forward, back and to each side of the shin's axis
  const toe = foot ? (foot[2] - ld) / 2 + .004 + foot[2] / 2 : ld / 2, heel = foot ? Math.max(ld / 2, foot[2] / 2 - (foot[2] - ld) / 2 - .004) : ld / 2, hw = Math.max(lw, foot?.[0] ?? 0) / 2;
  return { L, up: L * j, lo: L * (1 - j), gap: Math.abs(fig?.legL?.position.x ?? .125), H: fig?.height ?? 2, hipY: L + (fig?.spec?.hipLift ?? 0), s: fig?.baseScale ?? 1, toe, heel, hw, lw, ld };
};
const defaultStance = fig => { const d = dims(fig); return { footL: [-d.gap / d.H, 0, 0], footR: [d.gap / d.H, 0, 0] }; };
/** How far a boot may press into the ground before it is lifted onto its edge (m, in the figure's own units). */
export const SINK = .03;
const _sq = new T.Quaternion(), _sq2 = new T.Quaternion(), _sq3 = new T.Quaternion(), _se = new T.Euler(), _sv = new T.Vector3();
/**
 * A stance solved onto the legs of `fig`: { legL, legLz, kneeL, legR, legRz, kneeR, crouch (world m), off: [right,
 * forward] (world m, the hips from the mark), ankles: [left, right] (m each ankle stands above its sole; null: a foot
 * in the air) }. A foot on the ground the hips cannot reach lowers the hips (a wide stance sits lower), so no sole
 * hangs in the air. The feet stay where they stand when the pose's `turn` swings the hips over them. The rig has no
 * ankle: a boot is a box fixed to its shin and tilts with it, 0.2 m into the ground in a deep crouch. Here the boot is
 * levelled on the ground under the shin's end (levelBoots, through the pose key `ankles`), the ankle lifted until the
 * shin's own lowest corner is on the ground (it may press SINK into it), and a knee whose corner would go under the
 * ground carries the hips up: a kneel rests on the knee's edge. measure(fig).sunk says what is left under the ground.
 */
export function solveStance(fig, pose) {
  const { L, up, lo, gap, H, hipY, s, toe, heel, hw, lw, ld } = dims(fig), d = defaultStance(fig);
  const [hx, hf, drop] = pose.hips ?? [0, 0, 0], turn = pose.turn ?? 0, c = Math.cos(turn), sn = Math.sin(turn);
  const legs = [['L', -1, pose.footL ?? d.footL], ['R', 1, pose.footR ?? d.footR]].map(([k, side, f]) => {
    const rx = (f[0] - hx) * H, fw = (f[1] - hf) * H;                 // from the hips' centre, in the mark's frame
    // into the body's frame, which `turn` has swung to the left by that angle
    const bx = rx * c + fw * sn, bf = -rx * sn + fw * c, lift = (f[2] ?? 0) * H;
    return { k, jx: bx - side * gap, f: bf, lift, set: lift, planted: lift < .002 };
  });
  const out = { off: [hx * H * s, hf * H * s] };
  let hh = hipY, raise = 0;
  // the legs for the hips at their height and each sole at its lift; returns how far anything is still under the
  // ground: [the deepest boot corner, the deepest knee corner] (m under the allowed SINK; < 0: clear)
  const solve = () => {
    hh = hipY * (1 - clamp(drop, 0, .92)) + raise;
    for (const g of legs) if (g.planted) hh = Math.min(hh, g.lift + Math.sqrt(Math.max(.02, (L * .992) ** 2 - g.jx * g.jx - g.f * g.f)));
    let boot = -Infinity, knees = -Infinity;
    for (const g of legs) {
      let x = g.jx, y = Math.max(.05, hh - g.lift), f = g.f, D = Math.hypot(x, y, f);
      const Dc = clamp(D, Math.abs(up - lo) + .02, L * .9995); x *= Dc / D; y *= Dc / D; f *= Dc / D;
      const ck = clamp((Dc * Dc - up * up - lo * lo) / (2 * up * lo), -1, 1), knee = Math.acos(ck);
      const A = Math.max(1e-3, up + lo * ck), B = lo * Math.sin(knee), z = Math.asin(clamp(x / A, -1, 1));
      const leg = Math.atan2(f, y) + Math.atan2(B, A * Math.cos(z));
      out['leg' + g.k] = leg; out['leg' + g.k + 'z'] = z; out['knee' + g.k] = knee;
      // how far the boot's lowest corner hangs under the middle of its sole, the shin tilted as it now is
      _sq2.setFromEuler(_se.set(leg, 0, z, 'XYZ')); _sq.copy(_sq2).multiply(_sq3.setFromEuler(_se.set(-knee, 0, 0, 'XYZ')));
      // (the boot itself is levelled on the ground under the shin: levelBoots)
      let dip = 0; for (const vx of [-lw / 2, lw / 2]) for (const vz of [-ld / 2, ld / 2]) dip = Math.max(dip, -_sv.set(vx, 0, vz).applyQuaternion(_sq).y);
      g.dip = dip;
      g.ankle = hh + _sv.set(0, -up, 0).applyQuaternion(_sq2).y + _sv.set(0, -lo, 0).applyQuaternion(_sq).y; // where the shin's end really is above the ground
      // ... and how low the knee's corners are
      const kneeY = _sv.set(0, -up, 0).applyQuaternion(_sq2).y; let kd = 0;
      for (const vx of [-lw / 2, lw / 2]) for (const vz of [-ld / 2, ld / 2]) kd = Math.max(kd, -_sv.set(vx, 0, vz).applyQuaternion(_sq).y, -_sv.set(vx, 0, vz).applyQuaternion(_sq2).y);
      boot = Math.max(boot, dip - SINK - g.ankle); knees = Math.max(knees, -SINK - (hh + kneeY - kd));
    }
    return [boot, knees];
  };
  // the soles are lifted until the shins' lowest corners are on the ground (damped: a lifted sole tilts the shin
  // again), and whatever is still under it after that (a knee in a kneel, a shin in a squat too deep) carries the hips
  // up; both in the same passes, because hips that rise straighten the legs and change what the soles need
  for (let pass = 0; pass < 30; pass++) {
    solve();
    for (const g of legs) g.lift = Math.max(g.set, g.lift + (Math.max(g.set, g.dip - SINK) - g.ankle) * (pass < 2 ? 1 : .6));
    if (pass < 5) continue;
    const [boot, knees] = solve(), under = Math.max(boot, knees);
    if (under < .003) break;
    raise += under * .8;
  }
  solve();
  out.crouch = (hipY - hh) * s;
  out.ankles = legs.map(g => Math.max(0, g.ankle - g.set)); // how far each ankle stands above its boot's sole (a lifted foot: above where its sole is carried)
  return out;
}
// ------------------------------------------------------------------ ankles
const _bq = new T.Quaternion(), _bv = new T.Vector3();
/** The boot meshes of a figure (the box makeFigure puts on the end of each shin) and where they rest: found once. */
function bootsOf(fig) {
  if (fig.userData.boots !== undefined) return fig.userData.boots;
  const foot = fig.spec?.leg?.foot?.size, { lo } = dims(fig), out = {};
  if (foot) for (const k of ['L', 'R']) {
    const m = fig['shin' + k]?.children.find(c => c.isMesh && !c.isSkinnedMesh && Math.abs(c.position.y - (-lo + foot[1] / 2 - .001)) < .01 && Math.abs((c.geometry.parameters?.depth ?? 0) - foot[2]) < .01);
    if (m) out[k] = { mesh: m, pos: m.position.clone(), quat: m.quaternion.clone(), ankle: new T.Vector3(0, -lo, 0) };
  }
  return (fig.userData.boots = out.L && out.R ? out : null);
}
/**
 * The rig has no ankle: a boot is fixed to its shin and tilts with it, toe or edge into the ground in every bent
 * stance (0.2 m in a crouch). levelBoots(fig, ankles) turns each boot level under its shin end and sets it on the
 * ground, `ankles`: [left, right] how far each ankle stands above its sole (solveStance's; null leaves that boot
 * as the rig has it). levelBoots(fig) puts both back. resolve() asks for it through the pose key `ankles`, and a
 * hook on the figure's onPose does it after every poseFigure, so a figure posed by anything else has its boots as built.
 */
export function levelBoots(fig, ankles = null) {
  const boots = bootsOf(fig); if (!boots) return;
  ['L', 'R'].forEach((k, i) => {
    const b = boots[k], lift = ankles?.[i];
    if (lift === null || lift === undefined) { b.mesh.position.copy(b.pos); b.mesh.quaternion.copy(b.quat); return; }
    // the boot keeps the figure's own frame: undo the hips', the thigh's and the shin's turns
    _bq.copy(fig.hips.quaternion).multiply(fig['leg' + k].quaternion).multiply(fig['shin' + k].quaternion).invert();
    b.mesh.quaternion.copy(_bq).multiply(b.quat);
    b.mesh.position.copy(_bv.copy(b.pos).sub(b.ankle).add(_sv.set(0, -lift, 0)).applyQuaternion(_bq)).add(b.ankle);
  });
}
function installAnkles(fig) {
  if (!fig?.spec || fig.userData.ankleHook) return; fig.userData.ankleHook = true;
  const prev = fig.spec.onPose; fig.spec.onPose = (f, q) => { prev?.(f, q); levelBoots(f, q?.ankles ?? null); };
}
/**
 * A head upright in the WORLD, whatever the body under it does (BODY_ACTING.md "The head", the user's note of
 * 2026-11-28 on a film's commander: "why is the commander's head tilted in a weird way?"). A head's nod and roll are
 * built up from many layers that each look small: the trunk's lean, spine and twist, the pose's headPitch and headRoll,
 * a beat's overshoot, an idle's lookDown, a face script's nod for its emotion (grief -0.2, resolve -0.18) and its turn
 * to a look target, and a director's own look. Stacked, a mourner's head was 40 degrees down and, seen from three
 * quarters, read in the picture as a head rolled 30 degrees. uprightHead is the ONE place they are held: called last in
 * a frame, after every pose, face and look, it keeps the head's heading in the world (where it looks: the way a rider
 * goes, the one a speaker speaks to), and holds its nod within `down`..`up` and its roll within `roll` (radians, in the
 * world, not on the neck: 12 degrees down, 15 up, 4 of roll by default, so that a nod seen from three quarters reads as
 * a nod, under 9 degrees of tilt in the picture; FACIAL_ACTING.md: "keep it under 20 degrees or the brows hide the eyes"). A head whose trunk is far over (`trunk`: a bow, a fall, a body lying or in the air) is left
 * alone, as is a head far off upright (its up under `over` of the world up: 0.3, 73 degrees; a scene that keeps a crouching or rising head up passes more). Returns { pitch, roll, moved } (the head's world pitch and roll before, and the
 * angle it was turned, radians), or null when it was left alone.
 */
const _uq = new T.Quaternion(), _uP = new T.Quaternion(), _ue = new T.Euler(0, 0, 0, 'YXZ'), _uv = new T.Vector3();
export function uprightHead(fig, { down = .21, up = .26, roll = .07, trunk = .75, over = .3 } = {}) {
  const h = fig?.head, par = h?.parent; if (!h || !par) return null;
  par.updateWorldMatrix(true, false);
  par.getWorldQuaternion(_uP);
  if (_uv.set(0, 1, 0).applyQuaternion(_uP).y < Math.cos(trunk)) return null; // (the trunk far over: a bow, a fall, lying)
  _uq.copy(_uP).multiply(h.quaternion);
  if (_uv.set(0, 1, 0).applyQuaternion(_uq).y < over) return null; // (the head far over)
  _ue.setFromQuaternion(_uq, 'YXZ'); // y: the heading, x: the nod (+ looks up), z: the roll about the line of sight
  const pitch = _ue.x, r0 = _ue.z, p1 = Math.max(-down, Math.min(up, pitch)), r1 = Math.max(-roll, Math.min(roll, r0));
  if (Math.abs(p1 - pitch) < 1e-4 && Math.abs(r1 - r0) < 1e-4) return { pitch, roll: r0, moved: 0 };
  _ue.x = p1; _ue.z = r1;
  const before = _uq.clone();
  _uq.setFromEuler(_ue);
  h.quaternion.copy(_uP.invert()).multiply(_uq);
  h.updateMatrixWorld(true);
  return { pitch, roll: r0, moved: before.angleTo(_uq) };
}
/**
 * A head upright in the PICTURE (after uprightHead): what a viewer reads as a tilted head is the face's up seen through
 * the lens, and a nod that is small in the world (12-15 degrees) still leans the face 10-15 degrees in a three-quarter
 * view. For a face turned to the lens (more than `facing` of it toward the camera), the head is turned about the line
 * from the lens to it until its up leans at most `picture` radians in the picture (7 degrees by default): the nod and
 * the heading stay as the viewer reads them, the lean in the frame goes. `camera`: the lens the frame is drawn through
 * (its matrixWorld). Returns the angle taken out (radians), 0 when nothing was done.
 */
const _pq = new T.Quaternion(), _pr = new T.Quaternion(), _pv = new T.Vector3(), _pc = new T.Vector3(), _pu = new T.Vector3(), _pR = new T.Vector3(), _pU = new T.Vector3(), _pf = new T.Vector3();
export function uprightInPicture(fig, camera, { picture = .12, facing = .2 } = {}) {
  const h = fig?.head, par = h?.parent; if (!h || !par || !camera) return 0;
  camera.updateMatrixWorld?.();
  h.updateWorldMatrix(true, false);
  h.getWorldQuaternion(_pq); h.getWorldPosition(_pv); _pc.setFromMatrixPosition(camera.matrixWorld);
  const toCam = _pc.clone().sub(_pv).normalize();
  if (_pf.set(0, 0, -1).applyQuaternion(_pq).dot(toCam) < facing) return 0; // (a face not turned to the lens: a nod in profile reads as a nod)
  _pR.setFromMatrixColumn(camera.matrixWorld, 0); _pU.setFromMatrixColumn(camera.matrixWorld, 1);
  _pu.set(0, 1, 0).applyQuaternion(_pq);
  const ang = Math.atan2(_pu.dot(_pR), _pu.dot(_pU));
  if (Math.abs(ang) <= picture) return 0;
  const excess = ang - Math.sign(ang) * picture;
  // turned about the ray from the head to the lens: a positive turn about it (counter-clockwise as the lens sees it) leans
  // the up toward the picture's left, so the excess is taken back
  _pr.setFromAxisAngle(toCam, excess);
  _pq.premultiply(_pr);
  par.getWorldQuaternion(_pr);
  h.quaternion.copy(_pr.invert()).multiply(_pq);
  h.updateMatrixWorld(true);
  return Math.abs(excess);
}
/** A stance pose rewritten in leg angles (for mixing with an airborne pose): the stance keys become rig keys. */
function legsOf(fig, pose) {
  const { footL, footR, hips, ...rest } = pose, sol = solveStance(fig, pose), { s } = dims(fig);
  const { off, ...legs } = sol;
  return { ...rest, ...legs, off };
}
/**
 * A pose made ready for the rig: resolve(fig, mark, pose) -> { x, z, yaw, phase: 0, stride: 0, q } for
 * director.act(fig, r, t, r.q) (or poseFigure(fig, { ...r, ...r.q, y })). mark: { x, z, yaw, y? } where the figure
 * stands (a pose that carries its own x, z, yaw, as landing() and leap() return, needs no mark). The stance is solved
 * onto the legs and the hips' offset from the mark is added to the place.
 */
const _g = new T.Vector3(), _h = new T.Vector3();
export function resolve(fig, mark, pose = mark) {
  const p = hasStance(pose) && !hasLegs(pose) ? legsOf(fig, pose) : { ...pose };
  const yaw = pose.yaw ?? mark.yaw ?? 0, off = p.off ?? [0, 0]; delete p.off;
  const lx = off[0], lz = -off[1], cy = Math.cos(yaw), sy = Math.sin(yaw);
  const x = (pose.x ?? mark.x ?? 0) + lx * cy + lz * sy, z = (pose.z ?? mark.z ?? 0) - lx * sy + lz * cy;
  const { x: _x, z: _z, yaw: _y, phase: _p, stride: _s, airborne, footL, footR, hips, carry, ...q } = p;
  if (carry) q.lean = (q.lean ?? 0) + carry; // (landing(): the pitch a leap lands with, kept by the chest while the legs take it up)
  for (const k of ['elbowL', 'elbowR']) if (q[k] !== undefined && q[k] < .02) q[k] = .02; // an elbow does not fold backwards (a beat's overshoot past a straight arm, an idle's give)
  if (q.y === undefined && mark.y !== undefined) q.y = mark.y;
  if (fig?.userData) fig.userData.airborne = !!airborne; // the motion check leaves a body in the air alone
  for (const side of ['L', 'R']) { // reachL / reachR: [x, y, z, weight]: that hand to a point in the world, by IK
    const r = q['reach' + side]; if (!r) continue; delete q['reach' + side];
    const k = smooth(r[3] ?? 1); if (k <= .01) continue;
    if (k < .99 && fig?.poseFn && q.y !== undefined) { // part of the way from where the arm keys of the pose put it
      fig.poseFn(fig, { ...q, x, z, yaw, ['ik' + side]: undefined }); fig.updateMatrixWorld(true); fig['hand' + side].getWorldPosition(_h);
      q['ik' + side] = [lerp(_h.x, r[0], k), lerp(_h.y, r[1], k), lerp(_h.z, r[2], k)];
    } else q['ik' + side] = [r[0], r[1], r[2]];
  }
  for (const side of ['L', 'R']) { // (round 06) pinL / pinR: [x, y, z, pole x, y, z]: that fist held, by IK, at a point given in the MARK's own frame (m: where the figure has it when it is posed at the mark { x: 0, z: 0, yaw: 0, y: 0 }), its elbow toward `pole` (the chest's frame). What act()'s `cock` keeps a fist where it arrived with
    const p = q['pin' + side]; if (!p) continue; delete q['pin' + side];
    const mx = pose.x ?? mark.x ?? 0, mz = pose.z ?? mark.z ?? 0;
    q['ik' + side] = [mx + p[0] * cy + p[2] * sy, (q.y ?? 0) + p[1], mz - p[0] * sy + p[2] * cy];
    if (p.length >= 6) q['pole' + side] = [p[3], p[4], p[5]];
  }
  if (q.ankles && !airborne) installAnkles(fig); else delete q.ankles;
  const two = clamp(q.twoHand ?? 0), grip2 = q.grip2; delete q.twoHand; delete q.grip2;
  if (two > .02) secondHand(fig, q, two, grip2);
  return { x, z, yaw, phase: 0, stride: 0, airborne: !!airborne, q };
}
/**
 * The second hand on the weapon (a pose's twoHand: 0..1): the hand that does not hold fig.props.weapon is brought by
 * IK to the hilt, a fist below the first (weapon.userData.grip2: [x, y, z] on the weapon, default [0, -.13, 0]). The
 * target rides the chest, part of the way from where the pose's own arm keys put that hand (twoHand 0) to the hilt
 * (1), so a hand comes onto the weapon through a blend instead of snapping to it.
 * A pose may put that hand somewhere else on the weapon with the key grip2: [along, under], shares of the figure's
 * height: `along` from the first fist toward the tip (< 0: toward the pommel), `under` how far below the weapon's
 * line the hand carries it (a palm under a blade held level overhead, a hand on a haft). Two hands 0.3 of the body's
 * height apart make two arms, each a line of its own; two fists on one hilt over the head make one dark column
 * (BODY_ACTING.md "Overhead"). Poses that differ in grip2 blend: the hand slides along the weapon.
 */
function secondHand(fig, q, k, grip2 = null) {
  const weapon = fig?.props?.weapon; if (!weapon || !fig.poseFn || !fig.chest) return;
  const off = weapon.parent === fig.handL ? 'R' : 'L';
  fig.poseFn(fig, { ...q, x: 0, z: 0, y: 0, yaw: 0, ['ik' + off]: undefined }); fig.updateMatrixWorld(true);
  fig['hand' + off].getWorldPosition(_h);
  if (grip2) { // along the weapon's own line (its +Y), then straight down from it (the part of "down" that is square to the line)
    const H = dims(fig).H * dims(fig).s, o = weapon.getWorldPosition(new T.Vector3()), ax = weapon.localToWorld(new T.Vector3(0, 1, 0)).sub(o).normalize();
    _g.copy(o).addScaledVector(ax, grip2[0] * H);
    if (grip2[1]) { const down = new T.Vector3(0, -1, 0).addScaledVector(ax, ax.y); if (down.lengthSq() > 1e-4) _g.addScaledVector(down.normalize(), grip2[1] * H); }
  } else weapon.localToWorld(_g.set(...(weapon.userData.grip2 ?? [0, -.13, 0])));
  const store = (fig.userData.secondHand ??= {}), tgt = (store[off] ??= (() => { const o = new T.Object3D(); o.name = 'second hand'; fig.chest.add(o); return o; })());
  fig.chest.worldToLocal(_h.lerp(_g, smooth(k))); tgt.position.copy(_h); tgt.updateMatrixWorld(true);
  q['ik' + off] = tgt; q['pole' + off] ??= [off === 'L' ? -.7 : .7, -.5, .35];
}

/**
 * For writing a pose: the arm keys that put a hand where you want it with the weapon pointing where you want it.
 * aimArm(fig, pose, { side = 'R', hand: [right, up, forward], blade: [right, up, forward], weight = .5 }) ->
 * { armR, elbowR, wristR } (or L), rounded to 0.01 rad, to paste into the pose. `hand` is where the fist is, in
 * shares of the figure's standing height from its mark on the ground, in the mark's frame (as the stance's feet
 * are); `blade` is the way a thing held along the grip's +Y should point (leave it out to place the hand only);
 * `flat` is the way the broad face of the blade should look (toward the lens for a weapon held up to be seen: a flat
 * item sprite seen edge-on is a line).
 * The rest of `pose` (stance, lean, twist) is taken as it is, so aim the arm last. It searches from the pose's own
 * arm keys, so a rough guess picks the elbow's side. Not for every frame: use it while writing, keep the numbers.
 */
export function aimArm(fig, pose, { side = 'R', hand, blade = null, flat = null, weight = .5, stay = .02, iterations = 120, only = null } = {}) {
  if (!fig?.poseFn) throw new Error('aimArm needs a rigged figure (ironFigure.js makeFigure)');
  const H = dims(fig).H * dims(fig).s, grip = fig['hand' + side], want = new T.Vector3(hand[0] * H, hand[1] * H, -hand[2] * H);
  const dir = blade && new T.Vector3(blade[0], blade[1], -blade[2]).normalize(), up = new T.Vector3(), at = new T.Vector3(), qw = new T.Quaternion();
  const face = flat && new T.Vector3(flat[0], flat[1], -flat[2]).normalize();
  const arm = [...(pose['arm' + side] ?? [.3, side === 'R' ? .2 : -.2]), 0].slice(0, 3), w0 = pose['wrist' + side];
  let x = [arm[0], arm[1], arm[2], pose['elbow' + side] ?? .6, ...(Array.isArray(w0) ? [w0[0] ?? 0, w0[1] ?? 0, w0[2] ?? 0] : [w0 ?? -2, 0, 0])];
  const x0 = [...x], sz0 = side === 'R' ? x0[1] : -x0[1], vary = only === 'wrist' ? [4, 5, 6] : [0, 1, 2, 3, 4, 5, 6]; // only: 'wrist' turns the hand and leaves the arm and the elbow as the pose has them
  const wide = (x, lo, hi) => [x < lo ? x - .1 : lo, x > hi ? x + .1 : hi], LIM = { x: wide(x0[0], -1.5, 3.25), z: wide(sz0, -.85, 1.7), roll: Math.abs(x0[2]) > .7 ? Math.abs(x0[2]) + .1 : .7, wx: wide(x0[4], -3.3, -.8), wz: Math.abs(x0[6]) > .9 ? Math.abs(x0[6]) + .1 : .9 };
  const keys = v => ({ ['arm' + side]: [v[0], v[1], v[2]], ['elbow' + side]: v[3], ['wrist' + side]: [v[4], v[5], v[6]] });
  const cost = v => {
    // what a shoulder, an elbow and a wrist can do (the arm's sideways swing is mirrored for the left)
    const sz = side === 'R' ? v[1] : -v[1];
    // (a pose that starts outside one of them, an arm carried up through the side by reach(), widens that one to itself; a pose inside them is searched exactly as before round 04)
    if (v[3] < .03 || v[3] > 2.5 || v[0] < LIM.x[0] || v[0] > LIM.x[1] || sz < LIM.z[0] || sz > LIM.z[1] || Math.abs(v[2]) > LIM.roll || v[4] < LIM.wx[0] || v[4] > LIM.wx[1] || Math.abs(v[5]) > Math.max(face ? 1.75 : .9, Math.abs(x0[5]) + .1) || Math.abs(v[6]) > LIM.wz) return 1e9;
    const r = resolve(fig, { x: 0, z: 0, yaw: 0, y: 0 }, { ...pose, ...keys(v), twoHand: 0 }); fig.poseFn(fig, { ...r, ...r.q, keepIn: true }); fig.updateMatrixWorld(true);
    grip.getWorldPosition(at); let c = at.distanceToSquared(want) / (H * H) * 40;
    if (dir || face) grip.getWorldQuaternion(qw);
    if (dir) c += weight * (1 - up.set(0, 1, 0).applyQuaternion(qw).dot(dir));
    if (face) c += weight * .5 * (1 - Math.abs(up.set(1, 0, 0).applyQuaternion(qw).dot(face))); // the broad face of an item sprite is across the grip's X
    // near the guess (which picks the elbow's side), and the arm's own roll and the wrist's yaw only when they are needed
    let far = 0; for (let i = 0; i < v.length; i++) far += (v[i] - x0[i]) ** 2;
    return c + stay * far + 3e-3 * (v[2] * v[2] + (face ? 0 : v[5] * v[5]));
  };
  let best = cost(x), step = .5;
  for (let n = 0; n < iterations && step > .004; n++) {
    let moved = false;
    for (const i of vary) for (const d of [step, -step]) { const y = [...x]; y[i] += d; const c = cost(y); if (c < best - 1e-9) { best = c; x = y; moved = true; } }
    if (!moved) step /= 2;
  }
  const round = a => Math.round(a * 100) / 100, k = keys(x.map(round));
  if (!x[2]) k['arm' + side] = k['arm' + side].slice(0, 2);
  cost(x); grip.getWorldPosition(at);
  // miss: how far the fist ends from the target, m (not a pose key: it is not enumerable, so { ...pose, ...keys } leaves it out)
  return Object.defineProperty(k, 'miss', { value: +at.distanceTo(want).toFixed(3), enumerable: false });
}

// ------------------------------------------------------------------ arms that reach (round 04, the user's note)
// "The characters ... still stiff, especially the elbow part ... almost all character's elbow is always bent at the same
// degree all time ... when the soldier lift up the arm and point the sword to sky, his elbow should definitely be
// straight ... when the soldier thrust out his sword, the sword is straight out but the elbow is still bent."
// Until round 04 every weapon pose was written as a fist near the shoulder with the blade aimed by the wrist: the order
// held its elbow at 62 degrees, a thrust ended at 83 with the blade 45 degrees off the forearm, a waiting arm hung at 100.
// Read on the reference at 30 fps and full size (BODY_ACTING.md "Arms"; the frames are in
// outputs/skill-tests/body-acting/round-04/ref): an elbow has two states. FOLDED for a carry, a guard or a cocked
// wind-up (shot 16: the sword at the hip about 45 degrees, across the chest about 100; shot 22: a punch cocked 45-90;
// shot 18: fists over the shoulders 60-90), and STRAIGHT, within 10-15 degrees, at the extreme of every reach (shot 16:
// the sword arm from frame 1041 to 1056 while the shoulder swings it 150 degrees out to the side and up, the free arm
// thrown wide 1046-1053; shot 22: the punch 1301-1316; shot 18: arms wide 1134-1138, the slam 1150; shot 19: arms out
// 1164-1168, overhead 1188-1192, pressed on the shield 1196-1203). It goes from one to the other in 2-4 frames (25-45
// degrees a frame). What it never does is swing from the shoulder at one bent angle.
const armDims = fig => { const L1 = (fig?.armLen ?? .75) * (fig?.armJoint ?? .5), L2 = fig?.armGripDist ?? (fig?.armLen ?? .75) * (1 - (fig?.armJoint ?? .5)); return { L1, L2, L: L1 + L2 }; };
/** The bend of an elbow at full reach, rad (5 degrees: the reference's straight arms are within 10 of straight, and never a ruler). */
export const STRAIGHT = .09;
/** How far a figure's fist can get from its shoulder, m in the world (its scale included). */
export const armLength = fig => armDims(fig).L * (fig?.baseScale ?? 1);
/** The elbow's bend (rad, 0 straight) with the fist at `extend` (0..1) of the arm's length from the shoulder: 1 -> 0, 0.97 -> 28 degrees, 0.87 -> 60, 0.71 -> 90, 0.5 -> 120. */
export function elbowFor(fig, extend) { const { L1, L2, L } = armDims(fig), d = clamp(extend, Math.abs(L1 - L2) / L + 1e-3, 1) * L; return Math.acos(clamp((d * d - L1 * L1 - L2 * L2) / (2 * L1 * L2), -1, 1)); }
/**
 * What a viewer could measure on one arm of a posed figure: armOf(fig, 'R') -> { elbow (degrees of bend, 0 straight,
 * from the joints' places), extend (the fist's distance from the shoulder as a share of the arm's length), lift
 * (degrees the upper arm is off hanging straight down: 90 level, 180 straight up), shoulder, fist (world), and for a
 * hand that holds something: blade and fore (unit vectors: the thing's own length, the forearm), line (degrees between
 * the forearm and the thing's own length: 0 when a blade continues the arm) and along (degrees between the thing and the line from shoulder to fist: under 60 the arm presents it
 * outward, a point, a thrust, a raise; over 60 it is carried across the arm, a guard, a blade on the shoulder) }.
 */
export function armOf(fig, side = 'R') {
  fig.updateMatrixWorld(true);
  const S = fig['arm' + side].getWorldPosition(new T.Vector3()), E = fig['fore' + side].getWorldPosition(new T.Vector3()), W = fig['hand' + side].getWorldPosition(new T.Vector3());
  const up = E.clone().sub(S), lo = W.clone().sub(E), out = { elbow: up.angleTo(lo) * 180 / Math.PI, extend: S.distanceTo(W) / (up.length() + lo.length()), lift: up.angleTo(new T.Vector3(0, -1, 0)) * 180 / Math.PI, shoulder: S, fist: W };
  const prop = fig['hand' + side].children.find(c => c.visible !== false && (c.isMesh || c.children.length));
  if (prop) { const d = new T.Vector3(0, 1, 0).applyQuaternion(prop.getWorldQuaternion(new T.Quaternion())); out.line = d.angleTo(lo) * 180 / Math.PI; out.along = d.angleTo(W.clone().sub(S)) * 180 / Math.PI;
    out.blade = d; out.fore = lo.clone().normalize(); out.foreQ = fig['fore' + side].getWorldQuaternion(new T.Quaternion()); } // (round 06: the blade's and the forearm's own directions, and the forearm's turn, for what the fist holds against the arm)
  return out;
}
/**
 * An arm that reaches: the arm keys that put a fist where it is wanted with the elbow that distance needs. Far from the
 * shoulder the elbow opens, near it folds; nobody types `elbowR: 1.8`.
 * reach(fig, pose, { side = 'R',
 *   toward: [right, up, forward]  a direction from the shoulder, in the mark's frame (as the stance's feet are), with
 *   extend = 1                    how far along it the fist is, as a share of the arm's length (1: straight; 0.97: a
 *                                 long hanging arm, 28 degrees; 0.87: 60; 0.71: a right angle; 0.5: cocked at 120), or
 *   at: [right, up, forward]      a point, in shares of the figure's height from its mark: the elbow is whatever the
 *                                 distance asks, and a point out of reach is reached for with a straight arm (the
 *                                 result's `short` says by how many metres it missed: move the body, as a lunge does)
 *   blade = 'arm'                 what the fist holds continues the forearm (a point, a thrust: arm and blade one
 *                                 line) | [right, up, forward] the way it points | null (the pose's own wrist)
 *   flat: [right, up, forward]    the way the broad face of the blade looks (toward the lens for one held up)
 *   via: 'side' | 'front'         which way round the shoulder carries the arm there in a blend from a hanging arm:
 *                                 out through the side and up (the reference's order, shot 16) or forward and up
 *                                 (default: 'side' for a fist above the shoulder and more to the side than ahead)
 *   elbow: [right, up, forward]   (round 06) the side the elbow folds to, for a FOLDED arm whose elbow must point
 *                                 somewhere of its own: out to the side for a sword cocked beside the head (the
 *                                 reference's order, frames 1045-1053), down for a fist brought to the belt. The
 *                                 upper arm is rolled for it (the fist by IK, the arm's keys read back)
 *   straight = STRAIGHT }) -> { armR, elbowR, wristR } (or L) to spread into the pose, with .bend (degrees), .extend,
 * .short, .off and .via beside them (not enumerable). Without `elbow` it turns the shoulder two ways and never rolls the upper arm, so
 * one kind of pose is outside it: a FOLDED arm with its fist far out to its own side (further than the folded arm is
 * long: an elbow tucked in with the fist out wide). There the fist lands short of the side and `.off` says by how many
 * metres; write that pose with aimArm. The rest of `pose` (stance, lean, twist, shrug, lift) is taken as it
 * is: reach last. Not for every frame: use it while writing a pose, or once per figure (posesFor does, from REACHES).
 */
export function reach(fig, pose, { side = 'R', toward = null, at = null, extend = 1, blade = 'arm', flat = null, via = null, straight = STRAIGHT, elbow = null, lay = null, bladeOff = 50 } = {}) {
  if (!fig?.poseFn) throw new Error('reach needs a rigged figure (ironFigure.js makeFigure)');
  if (!toward && !at) throw new Error('reach: give `toward` (a direction from the shoulder) or `at` (a point)');
  const { H: H0, s } = dims(fig), H = H0 * s, { L1, L2, L } = armDims(fig), sgn = side === 'R' ? 1 : -1, body = { ...pose, twoHand: 0 };
  const show = keys => { const r = resolve(fig, { x: 0, z: 0, yaw: 0, y: 0 }, { ...body, ...keys }); fig.poseFn(fig, { ...r, ...r.q, keepIn: true }); fig.updateMatrixWorld(true); };
  show({});
  const arm = fig['arm' + side], S = arm.getWorldPosition(new T.Vector3());
  const want = at ? new T.Vector3(at[0] * H, at[1] * H, -at[2] * H) : S.clone().addScaledVector(new T.Vector3(toward[0], toward[1], -toward[2]).normalize(), L * s * clamp(extend, .2, 1));
  // in the chest's own frame, where the shoulder turns: the fist from the shoulder, no further than a straight arm
  const v = arm.parent.worldToLocal(want.clone()).sub(arm.position), far = Math.sqrt(L1 * L1 + L2 * L2 + 2 * L1 * L2 * Math.cos(straight)), d0 = v.length(), d = clamp(d0, Math.abs(L1 - L2) + .02, far);
  v.multiplyScalar(d / (d0 || 1));
  // the elbow from the distance; then the shoulder's two turns that carry a fist on that bent arm to the point (no
  // roll): sideways (z) and forward-and-up (x). Above the shoulder there are two ways there: over the front, or out
  // through the side
  const bend = Math.acos(clamp((d * d - L1 * L1 - L2 * L2) / (2 * L1 * L2), -1, 1)), ly = L1 + L2 * Math.cos(bend), lz = L2 * Math.sin(bend);
  const b0 = Math.asin(clamp(v.x / ly, -1, 1)), form = via ?? (v.y > .25 * d && Math.abs(v.x) > Math.abs(v.z) ? 'side' : 'front');
  const b = form === 'side' ? sgn * Math.PI - b0 : b0, c = -ly * Math.cos(b);
  let a = wrap(Math.atan2(v.z, v.y) - Math.atan2(-lz, c)); if (form === 'front' && a < -1.9) a += 2 * Math.PI;
  const round = x => Math.round(x * 1000) / 1000, keys = { ['arm' + side]: [round(a), round(b)], ['elbow' + side]: round(bend) };
  if (elbow) { // (round 06) the elbow to a side of its own: the fist put there by IK with the elbow toward `elbow`, and the arm's keys read back (the upper arm rolled)
    const P = arm.parent.localToWorld(arm.position.clone().add(v)), pole = new T.Vector3(elbow[0], elbow[1], -elbow[2]).normalize().applyQuaternion(arm.parent.getWorldQuaternion(new T.Quaternion()).invert());
    show({ ['ik' + side]: [P.x, P.y, P.z], ['pole' + side]: [pole.x, pole.y, pole.z] });
    const e = new T.Euler().setFromQuaternion(arm.quaternion, 'XYZ'); keys['arm' + side] = [round(e.x), round(e.z), round(e.y)]; keys['elbow' + side] = round(Math.max(.02, fig['fore' + side].rotation.x));
  }
  // (without a roll of the upper arm a folded arm cannot put its fist far out to its own side: `off` says how far the fist is from where it was asked, m)
  show(keys); const off = fig['hand' + side].getWorldPosition(new T.Vector3()).distanceTo(S.clone().add(want.clone().sub(S).multiplyScalar(d / (d0 || 1))));
  if (blade === 'arm') { // the blade continues the forearm; its flat turned about its own line
    let wy = 0;
    if (flat) {
      const face = new T.Vector3(flat[0], flat[1], -flat[2]).normalize(), q = new T.Quaternion(), x = new T.Vector3(); let best = -1;
      for (let k = -35; k <= 35; k++) { const y = k * .05; show({ ...keys, ['wrist' + side]: [-Math.PI, y, 0] }); const dot = Math.abs(x.set(1, 0, 0).applyQuaternion(fig['hand' + side].getWorldQuaternion(q)).dot(face)) - 1e-3 * Math.abs(y); if (dot > best) { best = dot; wy = y; } }
    }
    keys['wrist' + side] = [round(-Math.PI), round(wy), 0];
  } else if (blade === 'across' || Array.isArray(blade)) { // the wrist turns it the way it is told: solved in the forearm's frame, then the flat by search
    show(keys);
    if (blade === 'across') { // (2026-11-27) a CUT's blade at its contact, made close: `bladeOff` degrees (30-60: the references' c02, c12) from the forearm's line, turned toward `lay` (the side it is laid to: default level, across to the other side of the body)
      const f = fig['hand' + side].getWorldPosition(new T.Vector3()).sub(fig['fore' + side].getWorldPosition(new T.Vector3())).normalize(), l = lay ? new T.Vector3(lay[0], lay[1], -lay[2]) : new T.Vector3(-sgn, 0, -.2);
      l.addScaledVector(f, -l.dot(f)); if (l.lengthSq() < 1e-6) l.set(0, 1, 0).addScaledVector(f, -f.y); l.normalize();
      const b = f.multiplyScalar(Math.cos(bladeOff * Math.PI / 180)).addScaledVector(l, Math.sin(bladeOff * Math.PI / 180)); blade = [b.x, b.y, -b.z];
    }
    const u = new T.Vector3(blade[0], blade[1], -blade[2]).normalize().applyQuaternion(fig['fore' + side].getWorldQuaternion(new T.Quaternion()).invert());
    let wx = Math.atan2(u.z, u.y); if (wx > .35) wx -= 2 * Math.PI;
    const at0 = fig['hand' + side].getWorldPosition(new T.Vector3());
    const k2 = aimArm(fig, { ...body, ...keys, ['wrist' + side]: [wx, 0, -Math.asin(clamp(u.x, -1, 1))] }, { side, hand: [at0.x / H, at0.y / H, -at0.z / H], blade, flat, only: 'wrist' });
    keys['wrist' + side] = k2['wrist' + side];
  }
  return Object.defineProperties(keys, { bend: { value: +(bend * 180 / Math.PI).toFixed(1) }, extend: { value: +(d / L).toFixed(3) }, short: { value: +(Math.max(0, d0 - far) * s).toFixed(3) }, off: { value: +off.toFixed(3) }, via: { value: form } });
}
/** "Point the sword at the sky", "point at him": the pose with that arm at full stretch `toward` [right, up, forward], what it holds continuing it. */
export const pointArm = (fig, pose, toward, o = {}) => ({ ...pose, ...reach(fig, pose, { toward, extend: 1, blade: 'arm', ...o }) });
/**
 * "Thrust to there": the pose with the fist driven at a point `to` [right, up, forward] (shares of height from the
 * mark), the arm in line with the blade. A point the arm cannot reach is reached for at full stretch: give the pose a
 * stance that carries the shoulder there (POSES.lunge), or the thrust falls short (reach(...).short).
 */
export const thrustArm = (fig, pose, to, o = {}) => ({ ...pose, ...reach(fig, pose, { at: to, blade: 'arm', ...o }) });
/**
 * The cock before a thrust or a throw: the fist drawn back beside the ribs, the elbow folded behind it (105 degrees),
 * the point already on the line it will travel: `aim` [right, up, forward]. from: where the fist is drawn to, a
 * direction from the shoulder.
 */
export const cockArm = (fig, pose, aim = [0, 0, 1], { from = [.4, -.8, -.4], extend = .6, ...o } = {}) => ({ ...pose, ...reach(fig, pose, { toward: from, extend, blade: aim, ...o }) });
/** Where a hand carries a thing while nothing happens: folded, and staying folded. `where` is one of CARRIES. */
export const CARRIES = {
  hip: { toward: [.3, -1, .25], extend: .86, blade: [.15, -.25, .95] },   // the fist a hand ahead of the hip, the point low ahead
  low: { toward: [.3, -1, .12], extend: .985, blade: [.35, -.42, .84] },  // a long hanging arm, the point ahead of the toes
  chest: { toward: [-.45, -.35, 1], extend: .62, blade: [-.5, .8, .3] },  // across the chest, the point at the other shoulder
  guard: { toward: [.2, -.55, 1], extend: .7, blade: [-.1, .65, .75] },   // a fighting guard: the fist ahead of the belt, the point at a face
};
export const carryArm = (fig, pose, where = 'hip', o = {}) => { const c = typeof where === 'string' ? CARRIES[where] : where; if (!c) throw new Error(`carryArm: no carry "${where}"`); return { ...pose, ...reach(fig, pose, { ...c, ...o }) }; };
/**
 * The library's arms that reach, as reaches (posesFor fits them to a figure with reach(); POSES holds the same poses
 * solved for a body 0.5 m wide): { pose: { R | L: reach options } }. The other poses keep their fists near (a guard, a
 * blade on the shoulder, a cocked wind-up, hands on a weapon stood on the ground): AIMS.
 */
export const REACHES = {
  // waiting: an arm that hangs is long (the reference's line-up: 5-20 degrees), the point low ahead of the toes
  heroStand: { R: { toward: [.42, -1, .14], extend: .985, blade: [.5, -.4, .77] } },
  restStand: { R: { toward: [.14, -1, .32], extend: .975, blade: [.12, -.38, .92] } },
  hunch: { R: { toward: [.3, -1, .4], extend: .98, blade: [.22, -.42, .88] } },
  // the sword hanging at the hip before an order (shot 16, frames 1030-1038: about 45 degrees), drawn back for it (1039: 40)
  commandSlouch: { R: { toward: [.5, -1, -.12], extend: .92, blade: [.45, -.3, -.75] } },
  commandDip: { R: { toward: [.62, -1, -.5], extend: .94, blade: [.3, -.28, -.9] } },
  // the order: the arm at full stretch out through the side and up, 68 degrees above level as the reference's is
  // (frames 1044-1050), the blade at the sky; the free arm thrown out wide and straight (1046-1053)
  commandRaise: { R: { toward: [.4, 1, -.06], extend: 1, blade: [.1, 1, -.06], flat: [0, 0, 1], via: 'side' }, L: { toward: [-1, .1, .3], extend: .985, blade: null } },
  // a point, a thrust: arm and blade one line
  commandPoint: { R: { toward: [0, .1, 1], extend: 1, blade: 'arm' } },
  challenge: { R: { toward: [.04, .04, 1], extend: 1, blade: 'arm' } },
  lunge: { R: { toward: [0, .02, 1], extend: 1, blade: 'arm' }, L: { toward: [-.5, -.55, -1], extend: .985, blade: null } },
  // the weapon punched up: the arm long, the blade at the sky
  cheer: { R: { toward: [.2, 1, .06], extend: 1, blade: [.08, 1, .06], flat: [0, 0, 1], via: 'front' } },
  heroPose: { R: { toward: [.74, .68, -.1], extend: 1, blade: [.55, .8, -.2], flat: [0, 0, 1], via: 'side' } },
  // a blow landed: the arms long (shot 19, frames 1196-1203: pressed on the shield at full stretch)
  overheadHit: { R: { toward: [-.427, -.171, .888], extend: .995, blade: [0, -.12, 1] } }, // (the line from the shoulder to where the fist was before round 04, on the middle of the body: the blade lands where it did, 2 cm further on)
  // a slam: both arms long, down and ahead, the head of the weapon into the ground (shot 18, frame 1150)
  slamHit: { R: { toward: [-.598, -.72, .353], extend: .995, blade: [0, -.2, .98] } },
  // a landing: the weapon arm thrown back and long
  crouchLand: { R: { toward: [.62, -.1, -1], extend: .975, blade: [.5, .5, -.7] } },
  slideLow: { R: { toward: [.75, -.02, -1], extend: .975, blade: [.55, .45, -.7] } },
};

/**
 * A pose turned for the lens: the weapon arm aimed again so that the blade lies across the view from `eye` (the
 * camera's place in the world, [x, y, z]) with its flat to it, the fist left where the pose has it. A blade that points
 * at the lens or away from it is a dot on screen, and a raised sword seen from below shows half its length:
 * showToLens(fig, pose, { mark: { x, z, yaw, y } (where the figure stands), eye, side = 'R', keep = 0 (0..1: how much
 * of the blade's lean along the view to keep), lift = 0 (the blade tipped up by about that many radians first: clear of
 * an arm or a shoulder), arm = false (true: the whole arm is turned about the shoulder, not only the blade about the
 * fist: a straight arm stays straight and in line with its blade, and that line lies across the view) }) -> the pose
 * with new arm keys. For a held pose the lens must read
 * (an order, a hero pose, the top of a blow); seen(fig, camera).weapon measures the result (0.85 and over).
 */
export function showToLens(fig, pose, { mark = {}, eye, side = 'R', keep = 0, lift = 0, arm = false } = {}) {
  if (!fig?.poseFn || !eye) return pose;
  if (arm) { // the whole arm turned about the shoulder (round 04): arm and blade stay one line, and that line lies across the view
    const H = dims(fig).H * dims(fig).s, r0 = resolve(fig, { x: 0, z: 0, yaw: 0, y: 0 }, { ...pose, twoHand: 0 }); fig.poseFn(fig, { ...r0, ...r0.q, keepIn: true }); fig.updateMatrixWorld(true);
    const m = armOf(fig, side), yaw = mark.yaw ?? 0, dx = eye[0] - (mark.x ?? 0), dz = eye[2] - (mark.z ?? 0), c = Math.cos(yaw), sn = Math.sin(yaw);
    const at = new T.Vector3(dx * c - dz * sn, eye[1] - (mark.y ?? 0), dx * sn + dz * c), arm0 = m.fist.clone().sub(m.shoulder).normalize(), z0 = pose['arm' + side]?.[1] ?? 0;
    const held = fig['hand' + side].children.find(ch => ch.visible !== false && (ch.isMesh || ch.children.length)), tip = held && held === fig.props?.weapon ? fig.props.tip : null;
    const up = held ? new T.Vector3(0, 1, 0).applyQuaternion(held.getWorldQuaternion(new T.Quaternion())) : null; if (up) { up.y += lift; up.normalize(); }
    // the view is taken to the middle of what must lie across it (arm and blade are 2 m long, the lens often 2-3 m off:
    // the ray to the shoulder and the ray to the blade's middle are 20 degrees apart): solved, looked at, solved again
    let out = pose, mid = m.shoulder.clone();
    for (let n = 0; n < 3; n++) {
      const view = mid.clone().sub(at).normalize(), across = v => { const o = v.clone().addScaledVector(view, -(1 - keep) * v.dot(view)); return o.lengthSq() < 1e-4 ? v : o.normalize(); };
      const to = across(arm0), bl = up ? across(up) : null;
      out = { ...pose, ...reach(fig, pose, { side, toward: [to.x, to.y, -to.z], extend: m.extend, blade: bl ? [bl.x, bl.y, -bl.z] : null, flat: [view.x, view.y, -view.z], via: Math.abs(z0) > 1.6 ? 'side' : 'front', straight: Math.min(STRAIGHT, m.elbow * Math.PI / 180 + .02) }) };
      const r1 = resolve(fig, { x: 0, z: 0, yaw: 0, y: 0 }, { ...out, twoHand: 0 }); fig.poseFn(fig, { ...r1, ...r1.q, keepIn: true }); fig.updateMatrixWorld(true);
      const fist = fig['hand' + side].getWorldPosition(new T.Vector3()); mid = tip ? fist.clone().lerp(tip.getWorldPosition(new T.Vector3()), .5) : fig['arm' + side].getWorldPosition(new T.Vector3()).lerp(fist, .5);
    }
    return out;
  }
  const H = dims(fig).H * dims(fig).s, grip = fig['hand' + side];
  const r = resolve(fig, { x: 0, z: 0, yaw: 0, y: 0 }, { ...pose, twoHand: 0 }); fig.poseFn(fig, { ...r, ...r.q, keepIn: true }); fig.updateMatrixWorld(true);
  const at = grip.getWorldPosition(new T.Vector3()), up = new T.Vector3(0, 1, 0).applyQuaternion(grip.getWorldQuaternion(new T.Quaternion())); up.y += lift; up.normalize();
  // the eye in the figure's own frame (it stands at the origin here, facing -z)
  const yaw = mark.yaw ?? 0, dx = eye[0] - (mark.x ?? 0), dz = eye[2] - (mark.z ?? 0), c = Math.cos(yaw), sn = Math.sin(yaw);
  const view = at.clone().sub(new T.Vector3(dx * c - dz * sn, eye[1] - (mark.y ?? 0), dx * sn + dz * c)).normalize();
  const blade = up.clone().addScaledVector(view, -(1 - keep) * up.dot(view)); if (blade.lengthSq() < 1e-4) return pose; blade.normalize();
  return { ...pose, ...aimArm(fig, pose, { side, hand: [at.x / H, at.y / H, -at.z / H], blade: [blade.x, blade.y, -blade.z], flat: [view.x, view.y, -view.z] }) };
}

// ------------------------------------------------------------------ overlap: the body does not arrive all at once
const GROUP = k => /^(x|y|z|yaw|airborne|skid|phase|stride|run|squash|fly|roll|carry)$/.test(k) ? 'place'
  : /^head/.test(k) ? 'head' : /^(wrist|free)/.test(k) ? 'wrist' : /^elbow/.test(k) ? 'fore' : /^(arm|shrug|lift|ik|pole|twoHand|grip2)/.test(k) ? 'arm'
    : /^(lean|spine|twist|tilt)$/.test(k) ? 'torso' : 'root';
/**
 * A performance whose parts are offset in time: overlap(fn, leads) returns t => pose in which each group of keys
 * (root: hips, feet and legs; torso; arm; fore; wrist; head) is read `leads[group]` frames ahead of t (< 0: behind).
 * The place (x, y, z, yaw) is always read at t. A lead may also be given for one key (leads.armL = -5: the left arm
 * five frames after the beat, whatever its group does).
 */
export function overlap(fn, leads = LEAD, fps = FPS) {
  const leadOf = k => leads[k] ?? (GROUP(k) === 'place' ? 0 : leads[GROUP(k)] ?? 0);
  const all = [...new Set([0, ...Object.values(leads)])];
  return t => {
    const out = {};
    for (const lead of all) {
      const p = fn(t + lead / fps);
      for (const [k, v] of Object.entries(p)) if (leadOf(k) === lead) out[k] = v;
    }
    return out;
  };
}

// ------------------------------------------------------------------ the timing engine
const slowIn = u => { u = clamp(u); return lerp(smooth(u), 1 - (1 - u) ** 3, .15); }; // eased off and slowing into the top, half the way at about half the time
/**
 * act(fig, { base, beats }) -> t => pose. `base`: the pose (or t => pose) the figure is in when no beat plays.
 * A beat: { at, wind, hit, to?, from?, anticipation = 9, top = 4, strike = 3, hold = 12, settle = 8 (frames at 30 fps),
 *           over = .12 (overshoot past the hit, as a share of the strike), drift = .05 (the top keeps moving a little),
 *           topTo (a pose: the top travels from `wind` to it at an even rate, in place of the drift. The reference's
 *           weapon swings 35 degrees in the 5 frames of the top while the fists stay where they are; a drift along
 *           the way the arms came cannot do that, and a large one carries the blade into the head),
 *           sink = .03 (the held pose goes on pressing that share further over about 10 frames: a hold is never a
 *           freeze), breath = .022 (rad: the chest's heave while the pose is held; the arms, the head and the hips ride it, so weapon,
 *           head or free hand always travels half a centimetre a frame: a pose that goes dead reads as a paused film) }
 *   `at` is the time the strike arrives (the weapon hand on the hit pose). Before it: the anticipation eases from
 *   `from` (default: wherever the body is) up to `wind`, slowing in; the top holds `wind`; the strike goes to `hit`
 *   accelerating all the way, runs past it by `over` and springs back; `hit` is held; the settle eases to `to`
 *   (default: the base). **A hold ends in a move**: the reference holds a pose 10 frames (31 for a hero pose that
 *   is still settling, with a weapon and a camera that go on travelling) and then goes somewhere: `then` (or `to`) is
 *   the pose it goes to, a pose or t => pose (an idle); the default is the base. hold: Infinity is for a pose a cut
 *   ends, and needs things that keep moving (follow, life).
 * The body's parts are offset by LEAD (overlap), so the hips start the strike, the weapon arrives at `at` and the head
 * follows; pass leads: {} for none. parts: ['torso', 'arm', 'fore', 'wrist', 'head'] plays the beats on those parts only
 * and leaves the rest (the legs, the place) to the base: arms that strike while a leap carries the body.
 * life: t => a small pose laid over everything, beats and holds too (a head that goes on looking about, a hand that
 * flexes): what keeps a long hold from being a still.
 * Round 05 (the user: "the character's arm movement is much smoother" in the reference), two more things a beat may ask for:
 *   trail (frames; 0: off; 2.5)  LAG IS FOR TRAVEL (round 06). While the arm travels, what the fist holds hangs behind
 *           it: the blade points where the forearm pointed a moment ago (an average of where it has been, weighted
 *           exp(-age / trail)), so the lag grows with the forearm's own turning, on the arm's own path, at most
 *           trailMax (45) degrees. It fades over the last two frames of the strike and is GONE ON THE FRAME THE FIST
 *           STOPS: from `at` on the wrist is the pose's. (Round 05 let the blade go on closing on the arm as
 *           exp(-frames / trail) after the fist had stopped; the user, 2026-11-26: "the arm is pointing up but the
 *           sword is tilted side ways as if the sword is going to fall out of the hand". A blade that turns in a still
 *           fist, slowing into the arm's line, is a thing with no weight on a hinge.) Do not use it on a point, a
 *           thrust or a sword at the sky on a straight arm at all if the picture is close: there the blade arrives
 *           with the arm. trailSide: 'L' | 'R' (default: the hand that holds fig.props.weapon). It needs a rigged
 *           figure (fig.poseFn). Not with `swing` or `cock`.
 *   swing (true)  (round 06) the shoulders and the wrists TURN from one key pose to the next by the shortest way, in
 *           every blend of the beat (anticipation, strike, the spring of the hold, the settle). Mixed as numbers, the
 *           three angles of a wrist turned far, or of an upper arm rolled so its elbow folds out to the side, carry a
 *           blade the long way round or through the arm between two poses that look alike; with `swing` what the
 *           poses say is what is drawn in between. For a sword swung, brought down into both hands, levelled. Write
 *           its key poses with holdBlade (the same `flat` in each), or give them the same flat with sameFlat: a
 *           flat blade held the other way round is the same picture, and the turn between the two rolls it over.
 *           Through the STRIKE the blade goes from the wind-up's direction to the hit's in the world (on the wrist,
 *           after everything else): a fist brought down half a metre in two frames keeps its blade pointing where the
 *           two poses point it. Give the forearm and the wrist the arm's lead (leads: { ...LEAD, fore: .6, wrist: .6 }),
 *           so the blade starts with the arm and not a frame after it. swingSide: 'L' | 'R'.
 *           fold: true: through the strike the FIST is carried about the shoulder the shortest way from where the
 *           wind-up has it to where the hit has it, its distance from the shoulder changing evenly (IK, written back
 *           as arm keys): the elbow folds or opens steadily. For a fist brought in to the body (a sword taken into
 *           both hands at the belt) or driven out from it to a point. Without it the shoulder and the elbow each go
 *           their own way from one pose to the other, and between a long arm out to the side and a folded one at the
 *           belt the forearm swings round under the elbow.
 *   cock ({ to: a pose, frames: 5, pin: true })  (round 06) A TURN OF THE HAND IS A MOVE, written as one. The beat
 *           brings the fist to `hit` on `at` with the blade still behind the arm (where the hit pose has it); then,
 *           with the fist held where it arrived (IK; pin: false lets it ride the arm), the hand turns the blade over
 *           AT AN EVEN RATE for `frames` frames to the way the pose `to` holds it, while the rest of the body goes on
 *           from `hit` to `to` (the trunk still arriving, the elbow sinking). `to` is then the pose the beat holds.
 *           Through the strike the blade goes from the wind-up's direction to the hit's fast at first and slowing INTO
 *           the cock's own rate, so its turn is even through the frame the fist stops: nothing eases into the arm's
 *           line and nothing waits. The reference (shot 16, frames 1041-1050): the blade hangs 90 degrees behind the
 *           arm as it starts, 50-57 while it travels, 35 as the fist stops beside the helmet, then 15, 13, 12, 15, 18
 *           degrees a frame THROUGH the arm's line to 25-35 past it, and is held. `to` should hold the blade as a
 *           hand can: 20-40 degrees past the forearm on the side the elbow folds to, or square to a forearm that is
 *           level or low (a hammer grip). It implies `swing`.
 *   lead (true: for a thrust)  the point LEADS: through the strike the blade keeps to the line from where the wind-up has
 *           it to where the hit has it (cock the arm with cockArm, its blade on the line the thrust will travel: then the
 *           point is on that line before the fist moves and stays on it; without `lead` the wrist's keys are blended and
 *           the blade swings up to 50 degrees off the line in the middle of the strike). Also on the wrist, in the world.
 *   give (rad; 0: off; .2 for an arm held at full reach)  a straight arm is not a locked one: after the arrival the
 *           elbow gives (5 degrees a frame after, 10 at three frames, then about a third of `give` with the breath),
 *           so shoulder, elbow, wrist and blade are never one rigid bar through the hold. The reference's raised arm
 *           is 10-35 degrees through its hold: long, never folded, never locked. Only an elbow the hit pose has under
 *           20 degrees is given.
 */
export function act(fig, { base = POSES.heroStand, beats = [], leads = LEAD, fps = FPS, parts = null, life = null } = {}) {
  const baseAt = typeof base === 'function' ? base : () => base, mixPoses = blendPose;
  const B = [...beats].sort((a, b) => a.at - b.at).map(b => {
    const f = { ...TIMING, ...(b.tempo ? TEMPO[b.tempo] : null), over: .12, drift: .05, sink: .03, breath: .022, trail: 0, trailMax: 45, give: 0, ...b }; if (b.then !== undefined) f.to = b.then;
    if (b.tempo && !TEMPO[b.tempo]) throw new Error(`act: no tempo "${b.tempo}"`);
    // (2026-11-27) an answer to a blow starts ON the frame the blow lands, never before it; a chained beat is held until the next one's wind-up takes it; a beat with `through` goes on past its hit
    if (b.answer) { const n = b.react ?? 3; f.anticipation = 0; f.top = 0; f.strike = n; f.at = b.at + n / fps; f.struck = b.at; f.over = b.over ?? .06; f.drift = 0; }
    if (b.chain) { f.hold = b.hold ?? Infinity; f.settle = b.settle ?? 0; f.over = b.over ?? 0; f.sink = b.sink ?? 0; }
    if (f.through) f.follow = b.follow ?? (b.chain ? 1 : 4);
    if (f.cock) f.cock = { frames: 5, pin: true, ...f.cock, to: f.cock.to ?? f.hit }; // (round 06: a written turn of the hand; see the doc)
    const tS = f.at - f.strike / fps, tT = tS - f.top / fps, tA = tT - f.anticipation / fps, tH = f.at + f.hold / fps, tE = tH + f.settle / fps;
    return { ...f, tA, tT, tS, tH, tE };
  });
  const frozen = new Map(), IDLE = Symbol('base');
  function raw(t, upTo = B.length) {
    let i = -1; for (let j = 0; j < upTo; j++) if (t >= B[j].tA) i = j;
    if (i < 0) return upTo === B.length ? IDLE : baseAt(t);
    const b = B[i], blendPose = b.swing || b.cock ? (x, y, k, f) => mixPoses(x, y, k, f, true) : mixPoses; // (round 06: a swing's shoulders and wrists are mixed as turns)
    let from = b.from; if (!from) { from = frozen.get(i); if (!from) { from = raw(b.tA, i); frozen.set(i, from); } }
    const wind = b.wind ?? from; // (an answer has no wind-up: it starts from wherever the body is)
    if (t < b.tT) return blendPose(from, wind, slowIn((t - b.tA) / (b.tT - b.tA || 1)), fig);
    // the top: the weapon goes on travelling. With topTo, from the wind pose to that one at an even rate (a blade that
    // tips 25 degrees while the fists stay put); without, the old drift: a little further along the way it came
    if (t < b.tS) return b.topTo ? blendPose(wind, b.topTo, (t - b.tT) / (b.tS - b.tT || 1), fig) : blendPose(from, wind, 1 + b.drift * (t - b.tT) / (b.tS - b.tT || 1), fig); // (2026-12-03: `wind`, not `b.wind`: a beat with no wind threw here on its top frames)
    const top = b.topTo ?? (b.drift && b.wind ? blendPose(from, b.wind, 1 + b.drift, fig) : wind);
    if (t < b.at) {
      const u = clamp((t - b.tS) / (b.at - b.tS || 1));
      if (b.answer) return blendPose(top, b.hit, 1 - (1 - u) ** 2, fig); // thrown by the blow: fastest on the frame after the contact, slowing
      if (b.mid) { const um = clamp(1 - (b.midAt ?? 1) / (b.strike || 1), .05, .95); return u < um ? blendPose(top, b.mid, (u / um) ** 1.3, fig) : blendPose(b.mid, b.hit, (u - um) / (1 - um), fig); } // a swing: the arm is out by `mid`, and arm and blade sweep onto the hit as one line (the blade arrives edge-first)
      return blendPose(top, b.hit, u ** 1.7, fig);
    }
    // the hold lives: the arrival runs past the pose and springs back, the body goes on pressing into it a little
    // (b.sink of the strike's travel, most of it in the first 10 frames), and it breathes; the feet stay where they stand
    const since = (t - b.at) * fps, ring = b.over * Math.exp(-since / 4) * Math.sin(since / 8 * 2 * Math.PI) * 1.6 + b.sink * (1 - Math.exp(-since / 9));
    // (round 06) a beat with `cock`: the body goes on from the hit pose to the cocked one over the cock's frames, and that is the pose it holds
    const held = b.cock ? (since < b.cock.frames ? blendPose(b.hit, b.cock.to, smooth(since / b.cock.frames), fig) : b.cock.to)
      : b.through ? (since < b.follow ? blendPose(b.hit, b.through, 1 - (1 - since / b.follow) ** 2, fig) : b.through) : b.hit; // (2026-11-27) a cut goes on through: from the hit to the far side in `follow` frames, and that is what is held
    let hit = Math.abs(ring) > 1e-4 ? blendPose(wind, held, 1 + ring, fig) : { ...held };
    if (held.footL && hit.footL) { hit.footL = held.footL; hit.footR = held.footR; }
    if (b.breath) { // (hard breathing after an effort: 1.1 a second; the arms ride the chest, the head and the hips answer a quarter later)
      const ph = since / fps * 2 * Math.PI * 1.1, on = 1 - Math.exp(-since / 6), w = Math.sin(ph) * b.breath * on, q = Math.cos(ph) * b.breath * on;
      hit = addPose(hit, { spine: -w * 1.6, lean: w * .5, shrugR: w * .5, shrugL: w * .5, headPitch: w * 1.2 + q * .6, headYaw: q * 1.2, armR: [w * 1.5, 0], armL: [-q * 1.8, q * .8] });
    }
    if (b.give) { // (round 05) an arm at full reach gives: a bump as it arrives, then it rides the breath; never one bar
      const g = b.give * (Math.exp(-since / 6) * Math.max(0, Math.sin(since / 7 * Math.PI)) + .5 * (1 - Math.exp(-since / 4)) + .3 * Math.sin(since / fps * 2 * Math.PI * 1.1) * (1 - Math.exp(-since / 6)));
      for (const k of ['elbowL', 'elbowR']) if (held[k] !== undefined && held[k] < .35) hit[k] = Math.max(hit[k] ?? 0, .02) + Math.max(0, g);
    }
    if (t < b.tH) return hit;
    const then = typeof b.to === 'function' ? b.to(t) : b.to, to = then ?? baseAt(t); // (to: a pose, or t => pose for one that lives: an idle)
    if (t < b.tE) return blendPose(hit, to, smooth((t - b.tH) / (b.tE - b.tH || 1)), fig);
    return then ?? (upTo === B.length ? IDLE : to);
  }
  // the parts of the body are read at their own times while a beat plays; outside the beats the base is read at t,
  // whole (a base with its own timing, a landing, is not shifted)
  const leadOf = k => leads[k] ?? (GROUP(k) === 'place' ? 0 : leads[GROUP(k)] ?? 0), all = [...new Set([0, ...Object.values(leads)])];
  const anyAnswer = B.some(b => b.answer), beatAt = t => { let i = -1; for (let j = 0; j < B.length; j++) if (t >= B[j].tA) i = j; return i; };
  const fn0 = t => {
    const now = baseAt(t), out = {};
    for (const lead of all) {
      // (2026-11-27) no part of a struck body moves before the blow lands: where the beat that would be read ahead of time is an answer, that part is read at t
      const ahead = lead > 0 && anyAnswer ? beatAt(t + lead / fps) : -1, r = raw(ahead >= 0 && B[ahead].answer ? t : t + lead / fps), p = r === IDLE ? now : r;
      for (const [k, v] of Object.entries(p)) if (GROUP(k) !== 'place' && leadOf(k) === lead && (r === IDLE || !parts || parts.includes(GROUP(k)))) out[k] = v;
    }
    // where the body is belongs to the base, always (a beat's poses have no place: mixed in, it would drag the body to the origin)
    for (const [k, v] of Object.entries(now)) if (GROUP(k) === 'place' || (out[k] === undefined && parts && !parts.includes(GROUP(k)))) out[k] = v;
    if (parts) for (const k of Object.keys(out)) if (!parts.includes(GROUP(k)) && now[k] === undefined && GROUP(k) !== 'place') delete out[k];
    return life ? addPose(out, life(t)) : out;
  };
  // What the fist holds, made in the world, on the wrist, after everything else (the fist arrives on the frame it did).
  // Posed at the origin of the mark, so the place and the heading of the body are not part of it; a pure function of t.
  //   trail (round 05, cut back in round 06)  the blade hangs behind the travelling arm and is in line by the frame the fist stops
  //   lead  (round 05)  a thrust's point keeps to its line
  //   (swing, round 06, is made in the blends themselves: blendPose's turns)
  //   cock  (round 06)  a written turn of the hand at an even rate, about a fist held where it arrived
  const trailing = fig?.poseFn ? B.filter(b => b.trail > 0 || b.lead || b.cock || b.swing) : [], memo = new Map(), O = { x: 0, z: 0, yaw: 0, y: 0 };
  const show = p => { const r = resolve(fig, O, { ...p, ...O }); fig.poseFn(fig, { ...r, ...r.q, keepIn: true }); fig.updateMatrixWorld(true); };
  // (where the forearm pointed is read on whole frames and interpolated between them: a film played in real time asks for times
  //  that are on no grid, and reading the history exactly there posed the figure fourteen times more for every frame of a swing)
  const dirNow = k => fig['hand' + k].getWorldPosition(new T.Vector3()).sub(fig['fore' + k].getWorldPosition(new T.Vector3())).normalize();
  const foreOn = (i, k) => { const key = k + i; let v = memo.get(key); if (!v) { show(fn0(i / fps)); v = dirNow(k); memo.set(key, v); } return v; };
  const foreAt = (s, k) => { const x = s * fps, i = Math.floor(x + 1e-6), f = x - i; return f < 1e-5 ? foreOn(i, k) : foreOn(i, k).clone().lerp(foreOn(i + 1, k), f).normalize(); };
  const bladeAt = (s, k) => { const key = 'b' + k + Math.round(s * fps * 64); let v = memo.get(key); if (!v) { show(fn0(s)); v = new T.Vector3(0, 1, 0).applyQuaternion(fig['hand' + k].getWorldQuaternion(new T.Quaternion())); memo.set(key, v); } return v; };
  const turned = (out, k, q) => { const hand = fig['hand' + k], qh = hand.getWorldQuaternion(new T.Quaternion()), qp = hand.parent.getWorldQuaternion(new T.Quaternion()), e = new T.Euler().setFromQuaternion(qp.invert().multiply(q.multiply(qh)), 'XYZ'); return { ...out, ['wrist' + k]: [e.x, e.y, e.z] }; };
  // (round 06) the hand as the performance has it at a moment (its turn in the world, its place), and the wrist that gives the hand a turn in the world
  const quatAt = (s, k) => { const key = 'q' + k + Math.round(s * fps * 64); let v = memo.get(key); if (!v) { show(fn0(s)); v = fig['hand' + k].getWorldQuaternion(new T.Quaternion()); memo.set(key, v); memo.set('p' + k + Math.round(s * fps * 64), fig['hand' + k].getWorldPosition(new T.Vector3())); memo.set('e' + k + Math.round(s * fps * 64), fig.chest.worldToLocal(fig['fore' + k].getWorldPosition(new T.Vector3())).sub(fig['arm' + k].position)); memo.set('s' + k + Math.round(s * fps * 64), fig['arm' + k].getWorldPosition(new T.Vector3())); } return v; };
  const shoulderAt = (s, k) => { quatAt(s, k); return memo.get('s' + k + Math.round(s * fps * 64)); };
  const poleAt = (s, k) => { quatAt(s, k); return memo.get('e' + k + Math.round(s * fps * 64)); };
  const fistAt = (s, k) => { quatAt(s, k); return memo.get('p' + k + Math.round(s * fps * 64)); };
  const wristFor = (out, k, want) => { const qp = fig['hand' + k].parent.getWorldQuaternion(new T.Quaternion()), e = new T.Euler().setFromQuaternion(qp.invert().multiply(want), 'XYZ'); return { ...out, ['wrist' + k]: [e.x, e.y, e.z] }; };
  // from one way of holding the blade to the next by the shortest turn. A flat blade looks the same turned half a turn
  // about its own length: where a key pose holds it that other way round, the turn is made to the nearer of the two
  // (and counted in fn.flips: give the poses the same flat with sameFlat, or the blade rolls over on one frame)
  const HALF = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), Math.PI); let flips = 0;
  const between = (a, b, u) => { let to = b; const other = b.clone().multiply(HALF); if (a.angleTo(other) + .3 < a.angleTo(b)) { to = other; flips++; } return a.clone().slerp(to, clamp(u)); };
  // the times of a swing's world part are the weapon arm's own: with a lead of 0.6 frames the fist arrives 0.6 frames before
  // `at`, and the blade's turn is counted from there (give the forearm and the wrist the arm's lead: leads: { ...LEAD, fore: .6, wrist: .6 })
  const armLead = k => (leads['arm' + k] ?? leads.arm ?? 0) / fps;
  const swingQ = (b, t, k) => {
    const L = armLead(k), tS = b.tS - L, at = b.at - L, Q = s => quatAt(s, k), u = clamp((t - tS) / (at - tS || 1));
    if (!b.cock && b.mid) { const um = clamp(1 - (b.midAt ?? 1) / (b.strike || 1), .05, .95), tM = tS + (at - tS) * um; return u < um ? between(Q(tS), Q(tM), (u / um) ** 1.3) : between(Q(tM), Q(at), (u - um) / (1 - um)); } // (2026-11-27)
    if (!b.cock) return between(Q(tS), Q(at), u ** 1.7);
    // a cock: the blade slows into the even rate of the hand's turn, and goes through the frame the fist stops at that rate
    const n = b.cock.frames, tC = at + n / fps, total = Q(tS).angleTo(Q(at)), rate = Q(at).angleTo(Q(tC)) / n, even = total > 1e-4 ? clamp(rate * (at - tS) * fps / total) : 1;
    if (t < at) return between(Q(tS), Q(at), (1 - even) * (2 * u - u * u) + even * u);
    return between(Q(at), Q(tC), (t - at) * fps / n);
  };
  const trailed = t => {
    let out = fn0(t); const b = trailing.findLast(b => { if (!(b.swing || b.cock)) return t > b.tS && t < b.at; const L = armLead(b.swingSide ?? (fig.props?.weapon?.parent === fig.handL ? 'L' : 'R')); return t > b.tS - L && t < b.at - L + (b.cock ? b.cock.frames / fps : 0); }); if (!b) return out;
    const k = b.swingSide ?? b.trailSide ?? (fig.props?.weapon?.parent === fig.handL ? 'L' : 'R');
    if (b.swing || b.cock) {
      const want = swingQ(b, t, k), at = b.at - armLead(k), tS = b.tS - armLead(k); show(out);
      if (b.fold && t < at) { // the fist carried about the shoulder the shortest way from the wind-up's place to the hit's, its distance from the shoulder changing evenly (the elbow folds or opens steadily), the elbow kept between the sides the two poses have it
        const u = clamp((t - tS) / (at - tS || 1)) ** 1.7, v0 = fistAt(tS, k).clone().sub(shoulderAt(tS, k)), v1 = fistAt(at, k).clone().sub(shoulderAt(at, k)), d = lerp(v0.length(), v1.length(), u);
        const ax = new T.Vector3().crossVectors(v0, v1), dir = v0.clone().normalize(); if (ax.lengthSq() > 1e-10) dir.applyAxisAngle(ax.normalize(), v0.angleTo(v1) * u);
        const F = fig['arm' + k].getWorldPosition(new T.Vector3()).addScaledVector(dir, d), pole = poleAt(tS, k).clone().normalize().lerp(poleAt(at, k).clone().normalize(), u);
        show({ ...out, ['pin' + k]: [F.x, F.y, F.z, pole.x, pole.y, pole.z] });
        const e = new T.Euler().setFromQuaternion(fig['arm' + k].quaternion, 'XYZ'); out = { ...out, ['arm' + k]: [e.x, e.z, e.y], ['elbow' + k]: Math.max(.02, fig['fore' + k].rotation.x) };
      }
      if (b.cock?.pin && t > at) { // the fist stays where it arrived while the hand turns the blade and the body goes on arriving: put there by IK with the elbow on the side the pose has it, and written back as arm keys (so it does not matter where the figure stands)
        const n = b.cock.frames, w = 1 - smooth(((t - at) * fps - (n - 2)) / 2), F = fig['hand' + k].getWorldPosition(new T.Vector3()).lerp(fistAt(at, k), w);
        const pole = fig.chest.worldToLocal(fig['fore' + k].getWorldPosition(new T.Vector3())).sub(fig['arm' + k].position);
        show({ ...out, ['pin' + k]: [F.x, F.y, F.z, pole.x, pole.y, pole.z] });
        const e = new T.Euler().setFromQuaternion(fig['arm' + k].quaternion, 'XYZ'); out = { ...out, ['arm' + k]: [e.x, e.z, e.y], ['elbow' + k]: Math.max(.02, fig['fore' + k].rotation.x) };
      }
      return wristFor(out, k, want);
    }
    if (b.lead && t < b.at) { // the point leads: through the strike the blade keeps to the line from where the wind-up has it to where the hit has it
      const d0 = bladeAt(b.tS, k), d1 = bladeAt(b.at, k), ax = new T.Vector3().crossVectors(d0, d1), want = d0.clone();
      if (ax.lengthSq() > 1e-10) want.applyAxisAngle(ax.normalize(), d0.angleTo(d1) * clamp((t - b.tS) / (b.at - b.tS)) ** 1.7);
      show(out); const cur = new T.Vector3(0, 1, 0).applyQuaternion(fig['hand' + k].getWorldQuaternion(new T.Quaternion()));
      return cur.angleTo(want) < 2e-3 ? out : turned(out, k, new T.Quaternion().setFromUnitVectors(cur, want));
    }
    if (!(b.trail > 0) || t <= b.tS) return out;
    // the blade hangs behind the travelling arm (the lag grows with the forearm's own turning) and is in line by the frame the fist stops
    const a = Math.exp(-1 / b.trail), K = Math.ceil(5 * b.trail);
    const lag = new T.Vector3(); let w = a, old = null;
    for (let i = 1; i <= K; i++) { old = foreAt(Math.max(t - i / fps, b.tS), k); lag.addScaledVector(old, w); w *= a; }
    lag.addScaledVector(old, w / (1 - a));
    show(out); const now = dirNow(k); lag.add(now); if (lag.lengthSq() < 1e-8) return out; lag.normalize(); // (the figure stands in the pose of t from here on: its hand is read below)
    const fade = smooth((b.at - t) * fps / 2), ang = Math.min(now.angleTo(lag), b.trailMax * Math.PI / 180) * fade;
    const axis = new T.Vector3().crossVectors(now, lag); if (ang < 2e-3 || axis.lengthSq() < 1e-10) return out;
    return turned(out, k, new T.Quaternion().setFromAxisAngle(axis.normalize(), ang));
  };
  const fn = trailing.length ? trailed : fn0;
  fn.beats = B;
  /** (round 06) How many times a swing found a key pose holding the blade's flat the other way round (0 is right: sameFlat). */
  Object.defineProperty(fn, 'flips', { get: () => flips });
  /** The beats as actions for auditActing: [{ at, name }]. */
  fn.actions = (who, tip, name = 'beat') => B.map((b, i) => ({ who, tip, at: b.at, name: b.name ?? `${name} ${i + 1}` }));
  return fn;
}

// ------------------------------------------------------------------ landing and leap
const dirOf = yaw => [-Math.sin(yaw), -Math.cos(yaw)]; // the way a body with this yaw faces, in x and z
/**
 * A body that comes down out of the air: landing(fig, o) -> t => pose with its own place ({ x, y, z, yaw, airborne,
 * skid, ...keys }; hand it to resolve(fig, {}, pose)).
 *   at: the time of contact · to: [x, z] where the feet meet the ground · ground: its height there (a number or
 *   (x, z) => y) · heading: the way it travels (a yaw) · speed: over the ground at contact (m/s) · height: how far it
 *   falls (m) · gravity: m/s² (21.6: film falls are about twice as fast as real ones; the reference's hero drops
 *   2.7 m in 7 frames) · yaw0: the way it faces coming down and through the skid (default: the heading) · yaw1: the way it
 *   faces after the rise (the turn happens in the rise) · squashIn: frames from contact to the lowest point (2) ·
 *   slide: frames the low skid lasts (10) · rise: frames to stand up, turning (7) · crouch, low, into: the poses at
 *   contact, at the end of the skid and after the rise · hand: 'L' | 'R' | null, the hand that touches down · pivot:
 *   'L' | 'R', the foot the rise turns on (it stays where the skid left it and the other swings round; without it
 *   both feet circle the middle of the body, which reads as a turn on ice) · roll: the falling body rolled that far
 *   (rad) in its own plane, about its middle, upright again as it reaches the ground (the reference's X is rolled 30
 *   degrees in the picture: choose the sign for the lens) ·
 *   takeoff: { at, from: [x, z], apex (m above the higher end), pre: frames of crouch before it (5), run } makes it a
 *   leap (see leap()).
 * The skid covers speed × slide time / 2 (a steady brake to a stop). fn.contact, fn.end (the rise done), fn.events
 * ([{ t, kind: 'land' | 'skid', at: [x, y, z], dir: [x, z], strength }] for createDust and for sound).
 */
export function landing(fig, o) {
  const { at: tc, to, heading = 0, speed = 4, height = 4, gravity = 21.6, squashIn = 2, slide = 10, rise = 7, hand = 'L', fps = FPS,
    crouch = POSES.crouchLand, low = POSES.slideLow, into = POSES.heroStand, air = POSES.fall, reach = POSES.reach, takeoff = null } = o;
  const yaw0 = o.yaw0 ?? heading, yaw1 = o.yaw1 ?? yaw0, spin = o.spin ?? Math.sign(wrap(yaw1 - yaw0)) ?? 1;
  const groundAt = typeof o.ground === 'function' ? o.ground : () => o.ground ?? 0;
  const [dx, dz] = dirOf(heading), tSlide = slide / fps, dist = speed * tSlide / 2, tLow = tc + squashIn / fps, tUp = tc + tSlide, tEnd = tUp + rise / fps;
  const turn = (() => { let d = wrap(yaw1 - yaw0); if (spin > 0 && d < 0) d += 2 * Math.PI; if (spin < 0 && d > 0) d -= 2 * Math.PI; return d; })();
  const vImpact = Math.sqrt(2 * gravity * height), H = dims(fig).H * dims(fig).s;
  const pivot = o.pivot ?? null; // 'L' | 'R': the foot the rise turns on
  const gathered = o.gathered ?? blendPose(air, POSES.leapTuck, .55); // the fall before it opens
  const tk = takeoff && { pre: 5, apex: 1.2, ...takeoff }, leapPitch = tk && Array.isArray(o.pitch) ? o.pitch : null;
  function place(t) {
    if (t <= tc) {
      const tau = tc - t;
      if (tk) { // a leap: a parabola from the take-off to the contact
        if (t < tk.at) return { air: false }; // still on its approach: the place is the caller's (its route)
        const T0 = tk.at, u = clamp((t - T0) / (tc - T0)), y0 = groundAt(tk.from[0], tk.from[1]), y1 = groundAt(to[0], to[1]);
        return { x: lerp(tk.from[0], to[0], u), z: lerp(tk.from[1], to[1], u), y: lerp(y0, y1, u) + 4 * tk.apex * u * (1 - u), air: t > T0 && t < tc }; // (on the frame of contact it stands on the ground)
      }
      return { x: to[0] - dx * speed * tau, z: to[1] - dz * speed * tau, y: groundAt(to[0], to[1]) + Math.max(0, vImpact * tau - gravity * tau * tau / 2), air: tau > 0 };
    }
    const u = clamp((t - tc) / tSlide), s = dist * (1 - (1 - u) ** 2), x = to[0] + dx * s, z = to[1] + dz * s;
    return { x, z, y: groundAt(x, z), air: false };
  }
  function body(t) {
    if (t < tc) {
      if (tk) {
        const u = (t - tk.at) / (tc - tk.at);
        if (t < tk.at) return blendPose(tk.run ?? POSES.takeOff, POSES.takeOff, smooth((t - (tk.at - tk.pre / fps)) / (tk.pre / fps)), fig);
        // up into the air pose, which goes on changing while the body hangs (the legs swing through under it), then
        // the legs reach for the ground
        const hang = clamp((u - .3) / .48), top = addPose(tk.air ?? POSES.leapTuck, tk.drift ?? { legL: .34, legR: .28, kneeL: -.3, kneeR: -.34, headPitch: -.1 }, hang);
        return u < .78 ? blendPose(POSES.takeOff, top, slowIn(u / .3), fig) : blendPose(top, reach, smooth((u - .78) / .22), fig);
      }
      // the fall opens: gathered high up, flung wide into the X over the frames the lens sees, then the legs come
      // forward for the ground: it is never one pose lowered on a wire
      const tf = (tc - t) * fps, open = blendPose(gathered, air, smooth((11 - tf) / 7), fig);
      return tf > 3 ? addPose(open, { armL: [.05 * Math.sin(tf * .9), 0], armR: [0, .05 * Math.sin(tf * .8 + 1)], headPitch: .04 * Math.sin(tf * .7) }) : blendPose(open, reach, smooth(1 - tf / 3), fig);
    }
    if (t < tLow) return blendPose(reach, crouch, 1 - (1 - (t - tc) / (tLow - tc)) ** 2, fig);
    if (t < tUp) { // the low skid: sinking a little further with a small rebound, never still
      const u = (t - tLow) / (tUp - tLow), since = (t - tLow) * fps;
      return addPose(blendPose(crouch, low, smooth(u), fig), { hips: [0, 0, .035 * Math.exp(-since / 3) * Math.cos(since / 7 * 2 * Math.PI)] });
    }
    if (t < tEnd) { const u = (t - tUp) / (tEnd - tUp); return blendPose(low, typeof into === 'function' ? into(t) : into, lerp(smooth(u), 1 - (1 - u) ** 2, .35), fig); } // off the ground without a pause, settling in
    return typeof into === 'function' ? into(t) : into;
  }
  const lagged = overlap(body, o.leads ?? LAG_AFTER_LEGS, fps);
  const fn = t => {
    const p = place(t), pose = t < tc ? body(t) : lagged(t), k = smooth((t - tUp) / (tEnd - tUp));
    const out = { ...pose, yaw: yaw0 + turn * k, airborne: p.air, skid: t > tc && t < tUp + 2 / fps };
    if (p.x !== undefined) Object.assign(out, { x: p.x, y: p.y, z: p.z });
    if (p.air) { // stretched along the fall, squashed for two frames on the ground
      const tau = tc - t; out.squash = 1 + .07 * clamp(tau * fps / 4);
      if (!tk) out.fly = (o.pitch ?? .45) * clamp(tau * fps / 3) * Math.cos(wrap(heading - yaw0));
      if (!tk && o.roll && out.x !== undefined) { // rolled in its own plane about the middle of the body, coming upright for the ground
        const r = o.roll * smooth((tau * fps - .5) / 3), h = .5 * H, yaw = out.yaw;
        out.roll = r; out.x += Math.cos(yaw) * h * Math.sin(r); out.z += -Math.sin(yaw) * h * Math.sin(r); out.y += h * (1 - Math.cos(r));
      }
      else if (leapPitch) { // leaning into the take-off, arched back at the top, thrown forward onto the blow
        const u = clamp((t - tk.at) / (tc - tk.at)), [a, b, c] = leapPitch;
        out.fly = u < .5 ? lerp(a, b, smooth(u / .5)) : lerp(b, c, smooth((u - .62) / .3));
      }
    } else if (t >= tc && t < tc + 8 / fps) out.squash = 1 - .1 * Math.exp(-((t - tc) * fps) / 1.6);
    // on the ground the legs take the pitch up: the chest keeps what is left of it for 4 frames and the boots stand on
    // the ground. (Until round 03 the whole body stayed pitched about its feet for those frames, toes 8-11 cm under
    // the ground, and the check skipped any body with a pitch.)
    if (tk && leapPitch && t >= tc && t < tc + 4 / fps) out.carry = leapPitch[2] * (1 - smooth((t - tc) * fps / 4)); // (resolve() adds it to the lean, whatever beat is playing on the torso)
    if (pivot && t > tUp && out['foot' + pivot]) { // the rise turns on one foot: it stays where the skid left it, the other swings round
      const at = (foot, yaw) => { const f = dirOf(yaw), r = [Math.cos(yaw), -Math.sin(yaw)]; return [(r[0] * foot[0] + f[0] * foot[1]) * H, (r[1] * foot[0] + f[1] * foot[1]) * H]; };
      const a = at(low['foot' + pivot], yaw0), b = at(out['foot' + pivot], out.yaw), other = pivot === 'L' ? 'R' : 'L', u = clamp((t - tUp) / (tEnd - tUp));
      out.x = p.x + a[0] - b[0]; out.z = p.z + a[1] - b[1]; out.y = groundAt(out.x, out.z);
      if (u < 1 && out['foot' + other]) { const g = out['foot' + other]; out['foot' + other] = [g[0], g[1], (g[2] ?? 0) + .05 * Math.sin(u * Math.PI)]; }
    }
    const touch = hand && out.x !== undefined ? smooth((t - tc) * fps / 2) * (1 - smooth((t - tUp + 1 / fps) * fps / 3)) : 0;
    if (touch > .01) { // one hand to the ground beside the front foot, and off it again as the body rises
      const side = hand === 'L' ? -1 : 1, yaw = out.yaw, f = dirOf(yaw), r = [Math.cos(yaw), -Math.sin(yaw)];
      const hx = out.x + r[0] * side * .17 * H + f[0] * .12 * H, hz = out.z + r[1] * side * .17 * H + f[1] * .12 * H;
      out['reach' + hand] = [hx, groundAt(hx, hz) + .05 * H / 2, hz, touch];
    }
    return out;
  };
  fn.contact = tc; fn.low = tLow; fn.up = tUp; fn.end = tEnd; fn.place = place; fn.skid = dist;
  fn.events = [{ t: tc, kind: 'land', at: [to[0], groundAt(to[0], to[1]), to[1]], dir: [dx, dz], strength: clamp(vImpact / 9, .4, 1.6) },
    ...(dist > .15 ? [0, 1, 2, 3].map(i => { const u = (i + 1) / 5, s = dist * (1 - (1 - u) ** 2), x = to[0] + dx * s, z = to[1] + dz * s; return { t: tc + u * tSlide, kind: 'skid', at: [x, groundAt(x, z), z], dir: [dx, dz], strength: .5 * (1 - u) + .15 }; }) : [])];
  return fn;
}
/**
 * A leap: leap(fig, { at: take-off time, from: [x, z], to: [x, z], air: frames in the air (14), apex: m, pre: frames
 * of crouch before the take-off (5), run: the pose it comes from, airPose: the pose at the top (POSES.leapTuck; leapArch
 * for a blow cocked overhead), pitch: [at take-off, at the top, coming down] the whole body's pitch (rad, > 0 forward:
 * [.3, -.28, .2] leans into the jump, arches back at the top and throws itself onto the blow), ...landing options })
 * -> the same kind of function as landing(), with fn.takeoff. apexH: the height under the feet at the top as a share
 * of the figure's height (0.3; `apex` gives it in metres). The reference's leap is long and flat: 0.2-0.35 of his
 * height under the feet over 2 heights or more, 16 frames, the body thrown at the man it lands on.
 */
export function leap(fig, { at, from, to, air = 14, apex, apexH = .3, pre = 5, run, airPose, fps = FPS, ...rest }) {
  const tc = at + air / fps, d = Math.hypot(to[0] - from[0], to[1] - from[1]);
  apex ??= apexH * dims(fig).H * dims(fig).s; // the reference's leap: 0.2-0.35 of the body's height under the feet, over 2 heights or more
  const heading = rest.heading ?? Math.atan2(-(to[0] - from[0]), -(to[1] - from[1]));
  const fn = landing(fig, { speed: d / (air / fps) * .5, slide: 6, rise: 8, hand: null, ...rest, at: tc, to, heading, fps, takeoff: { at, from, apex, pre, run, air: airPose } });
  fn.takeoff = at;
  return fn;
}

// ------------------------------------------------------------------ idles
const pulse = (t, t0, rise, hold, fall) => smooth((t - t0) / rise) * (1 - smooth((t - t0 - rise - hold) / fall));
const GESTURES = {
  // eyes and head go to something at the side (30 degrees in a fifth of a second), stay, come back; the chest follows
  glance: (u, dir) => ({ headYaw: .6 * dir * pulse(u, 0, .16, .5, .3), headPitch: .06 * pulse(u, .05, .2, .45, .3), twist: .14 * dir * pulse(u, .12, .3, .4, .35), tilt: .03 * dir * pulse(u, .12, .3, .4, .35) }),
  // the weapon hefted: the hand comes up a forearm's length and the blade turns over, twice, and settles
  tap: u => { const k = pulse(u, 0, .12, .5, .25), w = Math.sin(clamp(u / .7) * 2 * Math.PI * 2) * k; return { armR: [.22 * k, .1 * k], elbowR: .45 * k + .12 * w, wristR: [.3 * w, 0, .25 * k], headPitch: -.16 * k, headYaw: -.14 * k }; },
  // the shoulders rolled back, the chest lifted, the weapon arm swung out and let fall
  adjust: u => ({ shrugR: .06 * pulse(u, 0, .15, .1, .3), shrugL: .05 * pulse(u, .1, .15, .1, .3), spine: -.12 * pulse(u, 0, .2, .15, .4), headRoll: .12 * pulse(u, .1, .2, .2, .4), armR: [.1 * pulse(u, .1, .2, .1, .3), .3 * pulse(u, .1, .22, .12, .3)], elbowR: .2 * pulse(u, .15, .2, .1, .3), armL: [-.12 * pulse(u, .2, .2, .15, .3), -.2 * pulse(u, .2, .2, .15, .3)] }),
  // a look down at the ground or the weapon, and up again
  lookDown: u => ({ headPitch: -.42 * pulse(u, 0, .2, .4, .3), spine: .08 * pulse(u, .08, .25, .35, .3), lean: .04 * pulse(u, .08, .25, .35, .3), headYaw: -.1 * pulse(u, .1, .2, .3, .3) }),
  // a foot lifted and set down further out, the hips going with it
  shiftFoot: u => ({ footL: [-.035 * smooth(u / .5), .03 * smooth(u / .5), .05 * Math.sin(clamp(u / .45) * Math.PI)], hips: [.03 * pulse(u, 0, .15, .2, .25), 0, .01 * pulse(u, 0, .15, .2, .25)], tilt: -.05 * pulse(u, 0, .15, .2, .25),
    headPitch: -.4 * pulse(u, 0, .14, .22, .3), headYaw: -.16 * pulse(u, .03, .14, .22, .3) }), // (with a look down at the foot)
  // the chin lifted at something ahead (20 degrees), the chest with it
  chinUp: u => ({ headPitch: .36 * pulse(u, 0, .18, .6, .35), spine: -.07 * pulse(u, .05, .25, .5, .35), lean: -.05 * pulse(u, .05, .25, .5, .35) }),
  // what is on the left arm hitched up (a shield, a bow sighted along): the hand travels a forearm's length and comes back
  hitch: u => ({ armL: [.42 * pulse(u, 0, .18, .35, .3), -.06 * pulse(u, 0, .18, .35, .3)], elbowL: .35 * pulse(u, .05, .18, .3, .3), shrugL: .05 * pulse(u, 0, .15, .3, .3), headYaw: .22 * pulse(u, .08, .2, .3, .3), tilt: .04 * pulse(u, 0, .2, .3, .3) }),
  // the weapon swung off its rest, out to the side and back (a sword off the shoulder, a mace lifted off the ground)
  // (round 05) what rests on the body is re-seated: the fist comes up 0.04 of the body's height and the elbow opens 23
  // degrees in about 5 frames, and it settles back in 8 (a blade lifted off the pauldron and laid down again)
  reseat: u => { const k = pulse(u, 0, .14, .05, .24), k2 = pulse(u, .03, .14, .05, .26); return { armR: [.16 * k, .06 * k], elbowR: -.4 * k2, shrugR: .03 * k, twist: .06 * k, headYaw: -.16 * pulse(u, .02, .14, .2, .3), spine: -.04 * k }; },
  heft: u => ({ armR: [.3 * pulse(u, 0, .2, .25, .3), .28 * pulse(u, 0, .2, .25, .3)], elbowR: -.3 * pulse(u, .04, .2, .22, .3), twist: .1 * pulse(u, 0, .2, .25, .3), headYaw: -.2 * pulse(u, .02, .15, .3, .3), spine: -.05 * pulse(u, 0, .2, .25, .3) }),
};
export const IDLE_KINDS = Object.keys(GESTURES).filter(k => k !== 'reseat'); // (the kinds an idle draws from by its seed: as before round 05, so no film's seeded idles change; 'reseat' is asked for by name)
/**
 * A seeded idle: idle(seed, { base, kinds, look = ±1 (the side its glances go), period (s between gestures: 2-3),
 * energy (the size of gestures and weight shifts), alive (the size of the breath and sway: 1; 0 only for a corpse),
 * arms (how much the elbows give with the weight and the breath: 1; a number or [left, right]; 0.3 for a hand that
 * rests on a hip, a shoulder or a weapon stood on the ground),
 * carry (round 05; 'R' | 'L' | { R: 'rest' | 'board', L: ... }: that arm CARRIES something, and a carry is not one
 * angle held for seconds: 'rest', a thing that rests on the body (a blade on a shoulder, a fist on a hip): the elbow
 * goes on opening and closing 10-12 degrees on a rhythm of about two seconds whatever `arms` says, and the wrist turns
 * against it, so the blade keeps its line on the pauldron while the arm under it lives; 'board', a shield on the
 * forearm: no counter-turn, the board's top edge tips 8-10 degrees with each shift of the weight. Give it the gesture
 * 'reseat' (or 'hitch' for the left arm) as one of its kinds: every period the thing is lifted and laid down again.
 * The reference's carries: 9-18 frames within 5 degrees in an action shot, about 50 in a line-up, and one arm leaves
 * what it carries for a gesture inside 2.8 s (shot 7); nobody holds one elbow angle for seconds) })
 * -> t => pose. The figure stands in `base` (default: one of STANDS by seed, mirrored for odd seeds). It is never
 * parked: it breathes and sways so that something moves at least a millimetre in every frame (the reference has no
 * principal frozen for a third of a second). It moves its weight from one leg to the other every few seconds (the
 * hips over the standing foot, the shoulders tipping the other way), and every 2-3 s does one of its two gestures:
 * a hand that travels a tenth of the body's height or a head that turns 20-30 degrees in under half a second
 * (IDLE_KINDS: glance, tap, adjust, lookDown, shiftFoot, chinUp, hitch, heft). Every number comes from the seed.
 */
export function idle(seed, o = {}) {
  const r = i => rnd(seed, i);
  const name = STANDS[Math.floor(r(1) * STANDS.length) % STANDS.length];
  const base = o.base ?? (r(2) < .5 ? POSES[name] : mirrorPose(POSES[name]));
  const kinds = o.kinds ?? [IDLE_KINDS[Math.floor(r(3) * IDLE_KINDS.length)], IDLE_KINDS[(Math.floor(r(3) * IDLE_KINDS.length) + 1 + Math.floor(r(4) * (IDLE_KINDS.length - 1))) % IDLE_KINDS.length]];
  const energy = o.energy ?? 1, alive = o.alive ?? 1, look = o.look ?? (r(5) < .5 ? -1 : 1), [armsL, armsR] = Array.isArray(o.arms) ? o.arms : [o.arms ?? 1, o.arms ?? 1];
  const rate = (o.rate ?? .32 + .09 * r(6)) * 2 * Math.PI, ph = r(7) * 6.283, sway = { period: o.sway ?? 3.4 + 2.6 * r(8), ph: o.phase ?? r(9) };
  const period = o.period ?? 2.0 + 1.0 * r(10), t00 = (o.phase ?? r(11)) * period - period, side = (base.hips?.[0] ?? 0) >= 0 ? 1 : -1;
  const f2 = (.17 + .07 * r(12)) * 2 * Math.PI, f3 = (.41 + .1 * r(13)) * 2 * Math.PI, p2 = r(14) * 6.283, p3 = r(15) * 6.283;
  const carried = typeof o.carry === 'string' ? { [o.carry]: 'rest' } : o.carry ?? {}, fc = (.46 + .08 * r(16)) * 2 * Math.PI, pc = r(17) * 6.283;
  const fn = t => {
    // never parked: the chest heaves (the arms and the head ride it: about 2 cm at the hands) and the weight sways a
    // quarter of a breath later (2 cm at the hips), so at every moment one of the two is moving; the head and the
    // weapon hand drift on rhythms of their own
    const b = Math.sin(t * rate + ph) * alive, q = Math.cos(t * rate + ph) * alive, h2 = Math.sin(t * f2 + p2) * alive, h3 = Math.sin(t * f3 + p3) * alive;
    // the weight goes across and comes back: a held shift, not a sine (0.6 s to move, then it stays)
    const c = t / sway.period + sway.ph, u = c - Math.floor(c), w = pulse(u, .08, .6 / sway.period, .42, .6 / sway.period) * energy;
    const d = { spine: -.034 * b, lean: .012 * b, shrugR: .011 * b, shrugL: .011 * b, headPitch: .03 * b + .025 * h3, headYaw: .07 * h2 + .03 * h3, headRoll: -side * .05 * w + .02 * h2,
      hips: [-side * .085 * w + .0115 * q, 0, .012 * w + .003 * b], tilt: side * .07 * w - .012 * q, twist: -side * .06 * w + .02 * h2,
      // an arm that waits is not a bracket (round 04): its elbow gives with the weight and the breath, 10 degrees and
      // more over a few seconds, and the shoulder lets it swing a little. `arms` scales it for a hand that rests on something
      elbowR: armsR * (.1 * h3 + .14 * w + .04 * b), elbowL: armsL * (.09 * h2 + .13 * (energy - w) * .6 + .04 * q), armR: [armsR * (.035 * h2 + .03 * w), 0], armL: [armsL * (.03 * h3 - .03 * w), 0] };
    // (round 05) an arm that carries: its elbow opens (never shuts further: the thing is against the body) on its own
    // rhythm, and for a thing at rest the wrist turns the other way by as much, so the thing keeps its line
    const turned = {};
    for (const k of ['L', 'R']) { const kind = carried[k]; if (!kind) continue;
      const hc = Math.sin(t * fc + pc + (k === 'L' ? 1.9 : 0)) * alive, ws = k === 'R' ? w : energy - w;
      const give = kind === 'board' ? .15 * ws + .09 * hc + .03 * b : -(.1 + .1 * hc + .03 * b + .05 * ws);
      d['elbow' + k] = give; d['arm' + k] = [.03 * b + .02 * hc, 0];
      if (kind !== 'board' && base['wrist' + k] !== undefined) turned[k] = give; }
    let pose = addPose(base, d);
    for (const k of Object.keys(turned)) { const w0 = pose['wrist' + k], a = Array.isArray(w0) ? [w0[0] ?? 0, w0[1] ?? 0, w0[2] ?? 0] : [w0, 0, 0]; pose['wrist' + k] = [a[0] - turned[k], a[1], a[2]]; }
    // gestures: one every `period` seconds (2-3), a seeded part of the period late, alternating between the two kinds
    const n = Math.floor((t - t00) / period), g0 = t00 + n * period + .35 * period * rnd(seed, 40 + n), len = 1.0 + .4 * rnd(seed, 80 + n);
    if (t >= g0 && t < g0 + len) pose = addPose(pose, GESTURES[kinds[((n % kinds.length) + kinds.length) % kinds.length]]((t - g0) / len, look), energy);
    for (const k of ['elbowL', 'elbowR']) if (pose[k] !== undefined && pose[k] < .05) pose[k] = .05; // (an elbow does not fold backwards)
    return pose;
  };
  fn.base = base; fn.kinds = kinds; fn.period = period; fn.sway = sway;
  return fn;
}
/**
 * Idles for a line of n: lineup(n, seed, { looks, bases, kinds, arms: [per figure: idle()'s arms], carry: [per figure: idle()'s carry] }) -> [fn...]. Every figure gets its own standing pose (LINEUP in
 * turn: tall, low, wide; every other one mirrored), its own pair of gestures, its own periods, and a start a share of a period after
 * its neighbour's, so no two move together.
 */
export function lineup(n, seed = 1, o = {}) {
  return Array.from({ length: n }, (_, i) => {
    const stand = POSES[LINEUP[i % LINEUP.length]];
    const k0 = (i * 2 + Math.floor(rnd(seed, 1) * IDLE_KINDS.length)) % IDLE_KINDS.length, k1 = (k0 + 1 + (i % (IDLE_KINDS.length - 1))) % IDLE_KINDS.length;
    return idle(seed * 131 + i * 17 + 3, {
      base: o.bases?.[i] ?? (i % 2 ? mirrorPose(stand) : stand), kinds: o.kinds?.[i] ?? [IDLE_KINDS[k0], IDLE_KINDS[k1]], look: o.looks?.[i] ?? (i < n / 2 ? -1 : 1),
      phase: (i * .618034 + rnd(seed, 2)) % 1, period: 2.0 + 1.0 * ((i * .381966 + rnd(seed, 3)) % 1), alive: o.alive, sway: 3.3 + 2.7 * ((i * .7548777 + rnd(seed, 4)) % 1), energy: o.energy, arms: o.arms?.[i], carry: o.carry?.[i],
    });
  });
}

// ------------------------------------------------------------------ runs, on top of cineGait
/**
 * How each of n runners differs: groupRun(n, seed) -> [{ phase (rad, added to the gait's), cadence (× steps; keep
 * the stride in step with it: speed is the route's), lean (×), sway, bounce, carry }]. The phases are spread over the
 * whole cycle, so no two runners' feet fall together; pump: how far each one's elbows fold as the fists come forward.
 */
export function groupRun(n, seed = 1) {
  const order = Array.from({ length: n }, (_, i) => i).sort((a, b) => rnd(seed, 100 + a) - rnd(seed, 100 + b));
  const pace = Array.from({ length: n }, (_, i) => i).sort((a, b) => rnd(seed, 700 + a) - rnd(seed, 700 + b)); // no two cadences alike either
  return Array.from({ length: n }, (_, i) => ({
    phase: (order[i] + .15 + .7 * rnd(seed, 200 + i)) / n * 2 * Math.PI,
    cadence: .93 + .14 * (pace[i] + .1 + .8 * rnd(seed, 300 + i)) / n, lean: .9 + .22 * rnd(seed, 400 + i), sway: .6 + .8 * rnd(seed, 500 + i), bounce: .8 + .4 * rnd(seed, 600 + i), pump: .85 + .3 * rnd(seed, 800 + i),
  }));
}
/** The lean of a run from its speed, rad: 20 degrees at an easy run (3.5 m/s), 30 at a sprint (7 m/s). */
export const runLean = speed => lerp(.35, .5, clamp((speed - 3.5) / 3.5));
/**
 * Pose keys to lay over a cineGait sample `w` (route(...)(t)) for a runner: runStyle(w, { carry: 'pump' | 'weapon' |
 * 'shoulder' | 'heavy' | 'shield' | { armR, elbowR, wristR } (a carry of your own, bobbed with the steps: aimArm
 * gives one for a figure's build), who: one entry of groupRun, heavy: 0..1 (a big body's roll and wide free arm),
 * round 05, each 0 by default (the picture of round 04): steady: 0..1 (carry 'heavy': the wrist turns against the
 * pumping arm, so a long weapon in a low fist keeps its line instead of swinging past the face), wrist: [x, y, z] (carry
 * 'heavy': how the fist holds it), weight: 0..1 (a carry on the shoulder or a shield: it bobs and the elbow gives 15-20
 * degrees a stride; without it those two carries hold one angle and check-film-acting.mjs names them frozen-elbow) }) -> { phase, run, lean, tilt, headPitch, headRoll, twist, arm
 * keys for the carry } (the stride stays the sample's: the director multiplies a pose's own `stride` into it). The body leans with the speed (runLean; the rig alone gives 20 degrees at any run),
 * rolls a little from foot to foot, the head stays level and lags the shoulders; a weapon is carried, not pumped.
 * director.act(fig, w, t, keys), or poseFigure(fig, { ...w, ...keys }).
 */
export function runStyle(w, { carry = 'pump', who = {}, heavy = 0, steady = 0, wrist = null, weight = 0 } = {}) {
  const run = clamp(w.run ?? 0), k = who.cadence ?? 1, phase = (w.phase ?? 0) * k + (who.phase ?? 0);
  const s = Math.sin(phase), c = Math.cos(phase), sway = who.sway ?? 1;
  const out = { phase, run: w.run,
    lean: (runLean(w.speed ?? 0) * (who.lean ?? 1) - .36) * run,
    tilt: .045 * sway * s * run, headRoll: -.04 * sway * Math.sin(phase - .5) * run, headPitch: .04 * Math.cos(2 * phase - .6) * run,
  };
  if (!run) return out;
  // the arms pump (round 04): each elbow opens as its fist goes back (15 degrees) and folds as it comes forward (65),
  // a little behind the shoulder's swing; the reference's runners go 15 to 60-70 every stride (shot 17), the rig alone
  // holds 78-96. Each runner folds its own amount (who.pump). A hand that carries something is set below.
  { const fold = (who.pump ?? 1) * 1.15, open = .26, u = x => { const k = clamp(.5 + .5 * x); return k * k * (3 - 2 * k); }, sl = Math.sin(phase - .35);
    out.elbowL = lerp(open, fold, u(-sl)) * run + .12 * (1 - run); out.elbowR = lerp(open, fold, u(sl)) * run + .12 * (1 - run); }
  // a long or heavy weapon rides the shoulder (the blade back past the head, as POSES.shoulderArms), bobbing with the steps
  const on = typeof carry === 'object' ? carry : carry === 'shoulder' ? POSES.shoulderArms : null; // (arm keys of the carry, aimed for a figure with aimArm)
  // (round 05, weight: 0..1, opt-in: the carried weight bobs: the fist rises on each footfall, the elbow gives 20 degrees over a stride and the wrist lets the head of the weapon lag a quarter of a step. No reference: nobody there rests a weapon on a shoulder at a run, they carry low)
  if (on) { const g = clamp(weight) * .175 * Math.sin(phase - .35); Object.assign(out, { armR: [on.armR[0] + .06 * c + clamp(weight) * .1 * Math.cos(2 * phase), on.armR[1], on.armR[2] ?? 0], elbowR: on.elbowR + .05 * s + g, wristR: [on.wristR[0] + .05 * c + clamp(weight) * .14 * Math.sin(phase - .35 - Math.PI / 2), on.wristR[1] ?? 0, on.wristR[2] ?? 0] }); }
  // a heavy body: the chest rolls hard against the hips and the free arm swings low and wide from the shoulder
  // (the reference's heavy rocks his whole upper body with every step, both arms swinging wide of the hips)
  if (heavy) Object.assign(out, { twist: .32 * s * heavy, tilt: (.045 + .15 * heavy) * sway * s * run, headRoll: -.1 * s * heavy, headYaw: -.2 * s * heavy, armL: [.25 - .7 * s * heavy, -.62 * heavy - .08], elbowL: .24 + .86 * clamp(.5 - .5 * Math.sin(phase - .35)) ** 1.5 });
  // (a sword carried at a run: the fist ahead of the hip, folded, and giving 30 degrees with every stride: a carry stays folded but is not a bracket)
  if (carry === 'weapon') Object.assign(out, { armR: [.42 + .2 * s, .22], elbowR: 1.12 + .28 * Math.sin(phase - .35), wristR: [-1.75 + .1 * s, 0, -.2] });
  // (round 05, 14:30: the board is HELD as POSES.shieldBrace holds it, ahead of the body on an arm out to its own side, the wrist posed. Before, the forearm lay across the
  //  chest with the wrist left to the rig's carry for a hanging arm, and the game's shield stood 6-7 cm in the forearm that held it at every stride: check-film-grips on the camera-shots film)
  if (carry === 'shield') Object.assign(out, { armL: [.92 + .08 * s, -.25], elbowL: 1.1 - clamp(weight) * .17 * Math.sin(phase - .35), wristL: [-.72, .22, -.18], armR: [.45 + .12 * s, .25], elbowR: 1.2 + clamp(weight) * .26 * Math.sin(phase - .35), wristR: [-1.75, 0, -.2] }); // (weight, round 05: the board rocks and the sword arm gives with the stride; the reference's charge, shot 14: a shield rocks 35-40 degrees a cycle)
  if (carry === 'heavy') Object.assign(out, { // arms low and wide, swinging from the shoulders; the chest rolls hard against the hips
    armR: [.25 + (s > 0 ? .7 : .5) * s, .66], elbowR: .24 + .86 * clamp(.5 + .5 * Math.sin(phase - .35)) ** 1.5,
    // (round 05, steady: the wrist turns against the shoulder and the elbow, so what the fist carries keeps its own line as the arm comes forward and folds, instead of flailing 120 degrees a stride past the face; behind the body it swings back with the arm, clear of the forearm that holds it)
    wristR: [(wrist?.[0] ?? -1.75) - steady * (.7 * Math.max(0, s) + .86 * clamp(.5 + .5 * Math.sin(phase - .35)) ** 1.5), wrist?.[1] ?? 0, wrist?.[2] ?? .3], armL: [.25 - .7 * s, -.66], elbowL: .24 + .86 * clamp(.5 - .5 * Math.sin(phase - .35)) ** 1.5, wristL: [-2.2, 0, 0],
    twist: .32 * s, tilt: .19 * sway * s, headRoll: -.1 * s, headYaw: -.2 * s });
  return out;
}

// ------------------------------------------------------------------ follow-through for what hangs on the body
const _p0 = new T.Vector3(), _p1 = new T.Vector3(), _q = new T.Quaternion(), _e = new T.Euler(), _up = new T.Vector3();
/** The weights of a hinged thing's answer to what drove it i steps ago: a damped swing of `period` frames. */
const swingWeights = (period, damping, n, step) => {
  const w0 = 2 * Math.PI / period, wd = w0 * Math.sqrt(1 - damping * damping), w = [];
  for (let i = 0; i < n; i++) { const tau = i * step; w.push(Math.exp(-damping * w0 * tau) * Math.sin(wd * tau)); }
  const sum = w.reduce((a, b) => a + b, 0) || 1; return w.map(x => x / sum);
};
const _weights = new Map(), weightsFor = (period, damping, n, step) => { const k = period + '/' + damping + '/' + n + '/' + step; let w = _weights.get(k); if (!w) _weights.set(k, w = swingWeights(period, damping, n, step)); return w; };
/**
 * What hangs on a body follows it late, swings past and settles: follow(fig, place, t, { part | parts, gain, max,
 * period = 16 (frames of one swing), damping = .3, lag }). A part is anything hinged at its top (hanging down its own
 * -Y): a cape, a tabard, a plume, a sash, a scabbard; `parts` takes several at once, each an Object3D or { part,
 * gain, max, period, damping }. `place(t)` must pose `fig` for time t (it is called for 14 moments of the last
 * 0.87 s, then for t). Each part answers the body's motion as a damped spring: it starts late (about 4 frames),
 * swings back by the speed the body had, is lifted by a fall and thrown sideways by a turn, and when the body stops
 * it swings on past its rest and back for about 20 frames: the part of a held pose that is still moving. It never
 * swings into the body. A part made in hinged lengths (part.userData.chain: the lengths below the first, each a
 * child of the one above and hinged at its top; four or five for a cape as wide as the shoulders) bends: each
 * length swings slower than the one above, so a wave runs down it, it curls on a turn, and it drapes off a bowed
 * back instead of standing out like a board. For cloth that folds or a chain on a weapon, bake it (cineBake.js).
 */
export function follow(fig, place, t, o = {}) {
  const list = (o.parts ?? [o.part ?? fig.props?.cape]).filter(Boolean).map(p => (p.isObject3D ? { part: p } : p));
  if (!list.length) { place(t); return; }
  const fps = o.fps ?? FPS, N = 14, step = 2, h = step / fps, anchor = fig.chest ?? list[0].part.parent, P = [], yaws = [];
  for (let i = N; i >= 0; i--) { place(t - i * h); fig.updateMatrixWorld(true); P[i] = anchor.getWorldPosition(new T.Vector3()); yaws[i] = fig.rotation.y; }
  // what drove a hinged thing i steps ago: [back, sideways] (rad), from the body's speed and spin then
  const drive = [];
  for (let i = 0; i < N; i++) {
    const vx = (P[i].x - P[i + 1].x) / h, vy = (P[i].y - P[i + 1].y) / h, vz = (P[i].z - P[i + 1].z) / h, yaw = yaws[i];
    const fwd = -(vx * Math.sin(yaw) + vz * Math.cos(yaw)), right = vx * Math.cos(yaw) - vz * Math.sin(yaw), spin = wrap(yaws[i] - yaws[i + 1]) / h;
    drive.push([Math.atan(Math.max(0, fwd) / 5) + Math.atan(Math.max(0, -vy) / 9) * .8, clamp(-Math.atan(right / 6) - spin * .06, -.8, .8)]);
  }
  anchor.getWorldQuaternion(_q); _e.setFromQuaternion(_q, 'YXZ');
  const pitch = _e.x; // < 0: the body bows forward (the cape lies on the back), > 0: it leans back (the cape hangs clear)
  for (const it of list) {
    const part = it.part, gain = it.gain ?? o.gain ?? 1, max = it.max ?? o.max ?? 1.0, period = it.period ?? o.period ?? 16, damping = it.damping ?? o.damping ?? .3, chain = it.chain ?? part.userData?.chain ?? [];
    const answer = per => { const w = weightsFor(per, damping, N, step); let b = 0, sd = 0; for (let i = 0; i < N; i++) { b += w[i] * drive[i][0]; sd += w[i] * drive[i][1]; } return [b * gain, sd * gain]; };
    const [b0, s0] = answer(period), top = clamp(b0 + Math.max(0, pitch) + .04, .04, max);
    part.rotation.x = -top; part.rotation.z = clamp(s0, -.7, .7);
    // each length below swings slower than the one above (a wave runs down), curls with the turn, and where the body
    // bows forward the lower lengths drop off the back and hang toward the ground
    let above = b0, sideAbove = s0; const hang = clamp(-pitch - top * .5, 0, 1.1);
    chain.forEach((seg, i) => {
      let [b, sd] = answer(period + 5 * (i + 1)); b = Math.max(b, -.14);
      seg.rotation.x = -clamp(b - above, -.5, .6) + hang * (i === 0 ? .5 : .3) / Math.max(1, chain.length / 2);
      seg.rotation.z = clamp(sd - sideAbove, -.5, .5); seg.rotation.y = clamp(sd, -.6, .6) * .35;
      above = b; sideAbove = sd;
    });
  }
}

/**
 * A long thing built from one end (the item sprites of minecraftWeapons.js start at the hilt) moved so that the fist
 * holds it at the middle of its length: a bow by its stave. gripAtMiddle(prop) shifts the meshes of `prop` (a group in
 * a hand) along the grip and across it, onto the solid part at mid-length (of a bow: the stave, not the string).
 */
export function gripAtMiddle(prop) {
  prop.traverse(m => {
    if (!m.isMesh) return;
    const g = m.geometry, p = g.attributes.position; g.computeBoundingBox();
    const b = g.boundingBox, mid = (b.min.y + b.max.y) / 2, band = (b.max.y - b.min.y) * .07, zs = [];
    for (let i = 0; i < p.count; i++) if (Math.abs(p.getY(i) - mid) < band) zs.push(p.getZ(i));
    if (!zs.length) { m.position.y -= mid; return; }
    const lo = Math.min(...zs), hi = Math.max(...zs), cut = (lo + hi) / 2, A0 = zs.filter(z => z < cut), B0 = zs.filter(z => z >= cut);
    const side = hi - lo < .04 ? zs : A0.length > B0.length ? A0 : B0; // the thicker part has more of the points
    m.position.set(m.position.x, m.position.y - mid, m.position.z - side.reduce((a, z) => a + z, 0) / side.length);
  });
  return prop;
}

/**
 * (round 06) A sword built from the end of its handle (the item sprites of minecraftWeapons.js: a third of the sprite
 * is handle and pommel) moved down through the fist until the fist is UNDER THE GUARD, with the pommel showing behind
 * it. Held by the end of its handle, a sword swings out from the fist like a flag and every turn of the wrist is a
 * turn of the whole thing about a point that is not in it; with the guard on the fist a turn of the sword is a turn
 * about the hand, as the reference's is (the user, 2026-11-26: "as if the sword is going to fall out of the hand").
 * gripAtGuard(prop, { fist = .13 (m from the grip to the fist's top: half a cube fist and a finger; .08 for the rig's
 * slab), gap (m between fist and guard: about one pixel of the sprite, so a guard square to the forearm clears a bracer)
 * }) -> how far it moved (m). Every child of `prop` moves
 * (its meshes, and a tip marker hung on it: fig.props.tip stays on the point). The guard is found as the widest part
 * across the blade's line in the lower 60% of the thing. Call it once, after the prop is built; not for a hafted
 * weapon (an axe, a mace: the fist is at the balance of the haft).
 */
export function gripAtGuard(prop, { fist = .13, gap = null } = {}) {
  // (a hafted weapon has no guard, as the note above says: an axe that says what it is, minecraftWeapons.js userData.kind, stays on its haft. Before
  //  2026-11-27 the search found nothing on an axe as its picture laid it, 0 m; on one turned the right way round it took the blade for a guard)
  if (prop?.userData?.kind === 'axe') return 0;
  const P = [], v = new T.Vector3(); let top = -Infinity, low = Infinity; prop.updateMatrixWorld(true);
  const inv = new T.Matrix4().copy(prop.matrixWorld).invert(), m4 = new T.Matrix4();
  prop.traverse(m => { if (!m.isMesh) return; const p = m.geometry.attributes.position; m4.multiplyMatrices(inv, m.matrixWorld); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m4); P.push([v.y, Math.hypot(v.z, 0)]); top = Math.max(top, v.y); low = Math.min(low, v.y); } });
  if (!P.length) return 0;
  const len = top - low, lower = P.filter(q => q[0] < low + .6 * len), wide = Math.max(...lower.map(q => q[1]));
  const under = Math.min(...lower.filter(q => q[1] > .5 * wide).map(q => q[0])); // the underside of the guard's arms
  const by = Math.max(0, under - fist - (gap ?? .05 * len));
  // (a mesh that sits square in the prop has its geometry moved, so its own box says how much handle is below the fist: check-film-grips.mjs allows a handle its own length inside the forearm that holds it; anything else, a tip marker, is moved as a whole)
  for (const c of prop.children) { if (c.isMesh && c.quaternion.angleTo(new T.Quaternion()) < 1e-6 && c.scale.distanceTo(new T.Vector3(1, 1, 1)) < 1e-6) { c.geometry.translate(0, -by, 0); delete c.geometry.userData.heldSamples; delete c.geometry.userData.guardSamples; } else c.position.y -= by; }
  prop.userData.gripAt = (prop.userData.gripAt ?? 0) + by;
  return by;
}
/**
 * (round 06) The way a hand holds a blade, written in the world and solved exactly: holdBlade(fig, pose, { side = 'R',
 * blade: [right, up, forward] (the way it points, in the mark's frame), flat: [right, up, forward] (the way its broad
 * face looks: toward the lens for a blade swung across the view) }) -> the pose with that wrist. No search and no
 * limits: what the pose says is what the hand does, and every pose written with the same `flat` holds the blade the
 * same way round (a swing between them never rolls it over). The arm keys of `pose` are taken as they are: reach first.
 */
export function holdBlade(fig, pose, { side = 'R', blade, flat = [0, 0, 1] } = {}) {
  if (!fig?.poseFn || !blade) return pose;
  const O = { x: 0, z: 0, yaw: 0, y: 0 }, hand = fig['hand' + side], r = resolve(fig, O, { ...pose, ...O, twoHand: 0 }); fig.poseFn(fig, { ...r, ...r.q, keepIn: true }); fig.updateMatrixWorld(true);
  const y = new T.Vector3(blade[0], blade[1], -blade[2]).normalize(), n = new T.Vector3(flat[0], flat[1], -flat[2]), x = n.addScaledVector(y, -n.dot(y));
  if (x.lengthSq() < 1e-6) x.set(1, 0, 0).addScaledVector(y, -y.x); x.normalize();
  const want = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, new T.Vector3().crossVectors(x, y)));
  const e = new T.Euler().setFromQuaternion(hand.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(want), 'XYZ');
  return { ...pose, ['wrist' + side]: [e.x, e.y, e.z] };
}
/**
 * (round 06) The same flat: a pose whose blade is held the other way round than in `ref` (turned half a turn about its
 * own length: the same picture for a flat blade, but a hand's turn from one to the other rolls it over) comes back with
 * its wrist turned to match. sameFlat(fig, ref, pose, side = 'R') -> the pose. For the key poses of a swing (act()'s
 * `swing` and `cock`): write the first, then sameFlat(fig, first, second), sameFlat(fig, second, third)...
 */
export function sameFlat(fig, ref, pose, side = 'R') {
  if (!fig?.poseFn) return pose;
  const O = { x: 0, z: 0, yaw: 0, y: 0 }, hand = fig['hand' + side];
  const q = p => { const r = resolve(fig, O, { ...p, ...O, twoHand: 0 }); fig.poseFn(fig, { ...r, ...r.q, keepIn: true }); fig.updateMatrixWorld(true); return hand.getWorldQuaternion(new T.Quaternion()); };
  const a = q(ref), b = q(pose), other = b.clone().multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), Math.PI));
  if (a.angleTo(other) + .05 >= a.angleTo(b)) return pose;
  const e = new T.Euler().setFromQuaternion(hand.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(other), 'XYZ');
  return { ...pose, ['wrist' + side]: [e.x, e.y, e.z] };
}

// ------------------------------------------------------------------ dust
/**
 * Dust for landings and skids: createDust(scene, { color, max }) -> { burst(event), update(t) }. An event is one of
 * landing().events ({ t, at, dir, strength }). Every puff is a function of time: flat-shaded blocks thrown out low
 * along the ground, rising a little, growing and fading over 0.7 s. `size` (2.4): a landing's cloud is about as wide
 * as the body that made it; one puff the size of a boot is not seen. But a cloud must not hide the squash it marks:
 * an event may carry low (m: no puff's top above that for its first 6 frames, twice that later: a landing's dust
 * stays under the bent knees, about 0.2 of the body's height), back (m: born that far behind the feet, against the
 * way of travel), away ([x, z]: a direction puffs are not thrown in: toward the lens) and size (x). In round 02 a
 * landing filmed at a quarter of the frame was a cloud with a sword in it.
 */
export function createDust(scene, { color = 0xc9b58c, max = 160, life = .7, size = 2.4 } = {}) {
  const geometry = new T.BoxGeometry(1, 1, 1), bursts = [], pool = [];
  const group = new T.Group(); group.name = 'dust'; scene.add(group);
  for (let i = 0; i < max; i++) { const m = new T.Mesh(geometry, new T.MeshBasicMaterial({ color, transparent: true, opacity: 0, depthWrite: false })); m.visible = false; group.add(m); pool.push(m); }
  return {
    group,
    burst(e, n = e.kind === 'skid' ? 9 : 22) { bursts.push({ ...e, n, seed: bursts.length + 1 }); },
    update(t) {
      let used = 0;
      for (const b of bursts) {
        const age = t - b.t;
        for (let i = 0; i < b.n && used < pool.length; i++) {
          const a = age - rnd(b.seed, i) * .05; if (a < 0 || a > life) continue;
          const m = pool[used++], u = a / life, sp = (1.2 + 2.2 * rnd(b.seed, 100 + i)) * b.strength; let ang = rnd(b.seed, 50 + i) * 6.283;
          if (b.away && Math.cos(ang) * b.away[0] + Math.sin(ang) * b.away[1] > 0) ang += Math.PI; // (not thrown toward the lens)
          // thrown out all round, more along the way the body was going; slowed by the air
          const out = (1 - Math.exp(-a * 5)) / 5 * sp, along = (1 - Math.exp(-a * 4)) / 4 * 2.2 * b.strength * rnd(b.seed, 150 + i);
          const back = b.back ?? 0, lim = b.low ? b.low * (1 + smooth((a - .2) / .3)) : Infinity; // the highest a puff's top may be now
          const sc = Math.min((.07 + .13 * rnd(b.seed, 250 + i)) * (1 + 1.8 * u) * Math.sqrt(b.strength) * size * (b.size ?? 1), lim * .6);
          const y = Math.min(.06 + (.25 + .5 * rnd(b.seed, 200 + i)) * b.strength * u * (1.6 - u), lim - sc * .7);
          m.position.set(b.at[0] + Math.cos(ang) * out + b.dir[0] * (along - back), b.at[1] + Math.max(sc * .3, y), b.at[2] + Math.sin(ang) * out + b.dir[1] * (along - back));
          m.scale.setScalar(sc);
          m.rotation.set(rnd(b.seed, 300 + i) * 3 + a, rnd(b.seed, 350 + i) * 3, a * 2);
          m.material.opacity = .55 * (1 - u) ** 1.5; m.visible = true;
        }
      }
      for (let i = used; i < pool.length; i++) pool[i].visible = false;
    },
  };
}

/**
 * createDust's puffs drawn as ONE instanced mesh (round 04 of army-rush-battle: a pool of single meshes is one draw call a
 * puff, and the horse kit's dustEvents for a troop at the gallop are about 10 puffs a second a horse; the horse test's ten-
 * rider shots went over the 700-draw budget with them). The same bursts and the same motion as createDust; a puff fades
 * by shrinking (one material: no opacity a puff), and its colour is the burst's own (e.color) or the pool's, varied a
 * little a piece. createDustInstanced(scene, { color, max, life, size, opacity }) -> { group, mesh, burst(e, n), update(t) }.
 */
export function createDustInstanced(scene, { color = 0xc9b58c, max = 600, life = .7, size = 2.4, opacity = .62 } = {}) {
  const geometry = new T.BoxGeometry(1, 1, 1), bursts = [], base = new T.Color(color), c = new T.Color(), m4 = new T.Matrix4(), q = new T.Quaternion(), e3 = new T.Euler(), p3 = new T.Vector3(), s3 = new T.Vector3();
  const mesh = new T.InstancedMesh(geometry, new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity, depthWrite: false }), max);
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage); mesh.frustumCulled = false; mesh.count = 0; mesh.name = 'dust (instanced)';
  for (let i = 0; i < max; i++) mesh.setColorAt(i, base);
  const group = new T.Group(); group.name = 'dust'; group.add(mesh); scene.add(group);
  return {
    group, mesh,
    burst(e, n = e.kind === 'skid' ? 9 : 22) { bursts.push({ ...e, n, seed: bursts.length + 1, col: e.color !== undefined ? new T.Color(e.color) : null }); },
    update(t) {
      let used = 0;
      for (const b of bursts) {
        const age = t - b.t; if (age < -.06 || age > life + .06) continue;
        for (let i = 0; i < b.n && used < max; i++) {
          const a = age - rnd(b.seed, i) * .05; if (a < 0 || a > life) continue;
          const u = a / life, sp = (1.2 + 2.2 * rnd(b.seed, 100 + i)) * b.strength; let ang = rnd(b.seed, 50 + i) * 6.283;
          if (b.away && Math.cos(ang) * b.away[0] + Math.sin(ang) * b.away[1] > 0) ang += Math.PI;
          const out = (1 - Math.exp(-a * 5)) / 5 * sp, along = (1 - Math.exp(-a * 4)) / 4 * 2.2 * b.strength * rnd(b.seed, 150 + i);
          const back = b.back ?? 0, lim = b.low ? b.low * (1 + smooth((a - .2) / .3)) : Infinity;
          // (it grows as createDust's does, then shrinks over the last half of its life in place of fading)
          const sc = Math.min((.07 + .13 * rnd(b.seed, 250 + i)) * (1 + 1.8 * u) * Math.sqrt(b.strength) * size * (b.size ?? 1), lim * .6) * (1 - smooth((u - .45) / .55));
          const y = Math.min(.06 + (.25 + .5 * rnd(b.seed, 200 + i)) * b.strength * u * (1.6 - u), lim - sc * .7);
          p3.set(b.at[0] + Math.cos(ang) * out + b.dir[0] * (along - back), b.at[1] + Math.max(sc * .3, y), b.at[2] + Math.sin(ang) * out + b.dir[1] * (along - back));
          q.setFromEuler(e3.set(rnd(b.seed, 300 + i) * 3 + a, rnd(b.seed, 350 + i) * 3, a * 2)); s3.setScalar(Math.max(1e-4, sc));
          mesh.setMatrixAt(used, m4.compose(p3, q, s3));
          const k = .88 + .24 * rnd(b.seed, 400 + i); mesh.setColorAt(used, c.copy(b.col ?? base).multiplyScalar(k)); used++;
        }
      }
      mesh.count = used; mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    },
  };
}

// ------------------------------------------------------------------ measuring a body, and the check
const _a = new T.Vector3(), _b = new T.Vector3(), _c = new T.Vector3(), _qa = new T.Quaternion(), _qb = new T.Quaternion(), _m = new T.Matrix4();
const DEG = 180 / Math.PI;
/** Where a sole is in the world (the end of the shin bone). */
export function soleOf(fig, side, out = new T.Vector3()) { const shin = fig['shin' + side]; return shin.localToWorld(out.set(0, -fig.legLen * (1 - fig.legJoint), 0)); }
/**
 * What a viewer could measure on a posed figure: { lean (degrees the chest is off the vertical), kneeL, kneeR
 * (degrees of bend), hip (hip height above the lower sole, as a share of the standing hip height), stance (distance
 * between the soles, as a share of the standing height), soleL, soleR (heights above the figure's own ground), head
 * (degrees the head is turned or tipped off the chest's axis), arms, legs (degrees the two sides differ, mirrored),
 * stiff (upright, symmetric, straight-legged, head square: a toy soldier) }.
 */
export function measure(fig) {
  fig.updateMatrixWorld(true);
  const s = fig.baseScale ?? fig.scale.x, standHip = (fig.legLen + (fig.spec?.hipLift ?? 0)) * s, H = fig.height * s;
  fig.chest.getWorldQuaternion(_qa); const lean = _a.set(0, 1, 0).applyQuaternion(_qa).angleTo(_b.set(0, 1, 0)) * DEG;
  const L = soleOf(fig, 'L', _a), R = soleOf(fig, 'R', _b), y0 = fig.getWorldPosition(_c).y, low = Math.min(L.y, R.y);
  const hipY = fig.hips.getWorldPosition(_c).y;
  const head = 2 * Math.acos(Math.min(1, Math.abs(fig.head.quaternion.w))) * DEG;
  // the two sides compared in a mirror: an arm's rotation with its sideways parts reversed
  const mir = (a, b) => { _qa.copy(a.quaternion); _qb.set(b.quaternion.x, -b.quaternion.y, -b.quaternion.z, b.quaternion.w); return _qa.angleTo(_qb) * DEG; };
  const arms = Math.max(mir(fig.armL, fig.armR), Math.abs(fig.foreL.rotation.x - fig.foreR.rotation.x) * DEG);
  const legs = Math.max(mir(fig.legL, fig.legR), Math.abs(fig.shinL.rotation.x - fig.shinR.rotation.x) * DEG);
  const kneeL = Math.abs(fig.shinL.rotation.x) * DEG, kneeR = Math.abs(fig.shinR.rotation.x) * DEG;
  // (hips against the figure's own ground: in a crouch the soles are lifted onto the balls of the feet)
  const out = { lean, kneeL, kneeR, hip: (hipY - Math.min(y0, low)) / standHip, stance: Math.hypot(L.x - R.x, L.z - R.z) / H, soleL: L.y - y0, soleR: R.y - y0, head, arms, legs, sunk: Math.max(0, y0 - lowestOf(fig)) };
  // a toy soldier: the reference's figures are never under 8 degrees off the vertical with a square head and matching limbs
  out.stiff = lean < 8 && head < 8 && arms < 15 && legs < 10 && Math.max(kneeL, kneeR) < 15;
  return out;
}
/**
 * The lowest point of a figure's legs and boots in the world (m): every corner of each boot's sole and of each knee.
 * Against the figure's own ground (its position's y) it says how far a boot is under the ground; the middle of a sole
 * does not (a boot is fixed to its shin and tilts with it).
 */
export function lowestOf(fig) {
  const { lo, toe, heel, hw, lw, ld } = dims(fig), boots = bootsOf(fig); let y = Infinity; fig.updateMatrixWorld(true);
  for (const k of ['L', 'R']) {
    const shin = fig['shin' + k], b = boots?.[k];
    if (b) { const p = b.mesh.geometry.parameters; for (const vx of [-p.width / 2, p.width / 2]) for (const vz of [-p.depth / 2, p.depth / 2]) y = Math.min(y, b.mesh.localToWorld(_a.set(vx, -p.height / 2, vz)).y); }
    else for (const [vx, vz] of [[hw, -toe], [-hw, -toe], [hw, heel], [-hw, heel]]) y = Math.min(y, shin.localToWorld(_a.set(vx, -lo, vz)).y);
    for (const vx of [-lw / 2, lw / 2]) for (const vz of [-ld / 2, ld / 2]) y = Math.min(y, shin.localToWorld(_a.set(vx, 0, vz)).y, shin.localToWorld(_a.set(vx, -lo, vz)).y); // the knee, the shin's end
  }
  return y;
}
/**
 * What the lens sees of a posed figure: seen(fig, camera) -> { size (the figure, feet to the top of the head, as a
 * share of the frame's height), inFrame (head and feet inside the picture), weapon (the share of the weapon's length
 * the lens sees: 1 square to the view, 0 pointing at the lens; needs fig.props.weapon and fig.props.tip), arms (the
 * same for the line from hand to hand: a spread of the arms seen end-on is a narrow shape) }. A key pose is acted for
 * the lens: its lines at least 0.85 seen, its figure the size the beat needs (BODY_ACTING.md, "Show the pose").
 */
export function seen(fig, camera) {
  fig.updateMatrixWorld(true); camera.updateMatrixWorld(true);
  const eye = camera.getWorldPosition(new T.Vector3());
  const share = (a, b) => { const d = b.clone().sub(a), len = d.length(); if (len < 1e-6) return 1; const view = a.clone().add(b).multiplyScalar(.5).sub(eye).normalize(); return Math.sqrt(Math.max(0, 1 - (d.dot(view) / len) ** 2)); };
  const top = fig.head.localToWorld(new T.Vector3(0, fig.spec?.head?.size?.[1] ?? .6, 0)), feet = fig.getWorldPosition(new T.Vector3());
  const a = top.clone().project(camera), b = feet.clone().project(camera), front = top.clone().sub(eye).dot(camera.getWorldDirection(new T.Vector3())) > 0;
  const out = { size: Math.abs(a.y - b.y) / 2, inFrame: front && Math.abs(a.x) <= 1 && Math.abs(a.y) <= 1 && Math.abs(b.y) <= 1, headIn: front && Math.abs(a.x) <= 1 && Math.abs(a.y) <= 1,
    arms: share(fig.handL.getWorldPosition(new T.Vector3()), fig.handR.getWorldPosition(new T.Vector3())) };
  if (fig.props?.weapon && fig.props?.tip) out.weapon = share(fig.props.weapon.getWorldPosition(new T.Vector3()), fig.props.tip.getWorldPosition(new T.Vector3()));
  return out;
}

/**
 * How big each kind of beat is filmed, as the figure's share of the frame's height, feet to the top of the head (it
 * may be over 1: the frame cuts the body). Measured on the reference at full size (BODY_ACTING.md "Show the pose"):
 * an order 1.05 (helmet at 12% of the height, cut at mid-thigh), a hero pose 0.83 falling to 0.67, a landing's crouch
 * 0.54-0.56 through the skid, the top of a blow 0.45 with nobody in front, a leap 0.40.
 */
export const SIZES = { order: 1, hero: .75, landing: .5, blow: .45, leap: .4 };
const _rect = (fig, camera) => { // the screen box of a body from its joints (no props, no cape): [left, bottom, right, top] in -1..1, and its distance
  const P = [fig.head.localToWorld(new T.Vector3(0, fig.spec?.head?.size?.[1] ?? .6, 0)), fig.armL.getWorldPosition(new T.Vector3()), fig.armR.getWorldPosition(new T.Vector3()), fig.hips.getWorldPosition(new T.Vector3()), soleOf(fig, 'L'), soleOf(fig, 'R')];
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; const w = .13 * (fig.baseScale ?? 1);
  for (const p of P) { const q = p.clone().project(camera), e = p.clone().add(new T.Vector3(0, w, 0).applyQuaternion(camera.quaternion)).project(camera), r = Math.abs(e.y - q.y); x0 = Math.min(x0, q.x - r); x1 = Math.max(x1, q.x + r); y0 = Math.min(y0, q.y - r); y1 = Math.max(y1, q.y + r); }
  return { box: [x0, y0, x1, y1], far: fig.chest.getWorldPosition(new T.Vector3()).distanceTo(camera.getWorldPosition(new T.Vector3())) };
};
/**
 * How a figure sits in the frame, for the size of a key pose: framed(fig, camera, others = []) -> { size (feet to the
 * top of the head, headgear included, as a share of the frame's height: cineFraming.js framing() gives the head),
 * head (the head's own height in the frame), facing (1: the face to the lens, -1: the back of the head), headIn,
 * handIn (the weapon hand inside the picture), covered (0..1: how much of the body's screen box is behind the body of
 * a figure of `others` that stands nearer the lens), by (its name) }. A key pose is filmed at the size its beat needs
 * (SIZES), whole, with nobody between it and the lens: "a pose the lens does not see was not acted".
 */
export function framed(fig, camera, others = []) {
  fig.updateMatrixWorld(true); camera.updateMatrixWorld(true);
  const h = framing(camera, [fig])[0], feet = fig.getWorldPosition(new T.Vector3()).project(camera);
  const hand = (fig.props?.weapon?.parent === fig.handL ? fig.handL : fig.handR).getWorldPosition(new T.Vector3());
  const front = hand.clone().sub(camera.getWorldPosition(new T.Vector3())).dot(camera.getWorldDirection(new T.Vector3())) > 0; hand.project(camera);
  const out = { size: h ? Math.abs(h.top - feet.y) / 2 : 0, head: h?.height ?? 0, facing: h?.facing ?? 0, headIn: !!h && h.inFrame && h.top <= 1 && h.top >= -1, handIn: front && Math.abs(hand.x) <= 1 && Math.abs(hand.y) <= 1, covered: 0, by: null };
  if (others.length && h) {
    const me = _rect(fig, camera), clip = b => [Math.max(-1, b[0]), Math.max(-1, b[1]), Math.min(1, b[2]), Math.min(1, b[3])], a = clip(me.box), area = Math.max(0, a[2] - a[0]) * Math.max(0, a[3] - a[1]);
    if (area > 1e-6) for (const o of others) {
      if (o === fig || !o.chest) continue; let vis = true; for (let x = o; x; x = x.parent) if (x.visible === false) vis = false; if (!vis) continue;
      const r = _rect(o, camera); if (r.far >= me.far) continue;
      const share = Math.max(0, Math.min(a[2], r.box[2]) - Math.max(a[0], r.box[0])) * Math.max(0, Math.min(a[3], r.box[3]) - Math.max(a[1], r.box[1])) / area;
      if (share > out.covered) { out.covered = share; out.by = o.name; }
    }
  }
  return out;
}

// ------------------------------------------------------------------ poses fitted to a figure's build
/**
 * Where each pose of the library wants its weapon hand and its blade (what aimArm solved the library's angles from,
 * on a body 0.5 m wide with a metre of blade): { pose: { R | L: { hand, blade, flat } } }, in shares of height from
 * the mark.
 */
export const AIMS = {
  heroStand: { R: { hand: [.27, .37, .03], blade: [.55, -.68, .35] } }, restStand: { R: { hand: [.2, .43, .13], blade: [.15, -.45, .85] } },
  shoulderArms: { R: { hand: [.21, .62, .13], blade: [.1, .62, -.78] } }, leanOnWeapon: { R: { hand: [.03, .5, .22], blade: [0, -1, .02] } },
  hunch: { R: { hand: [.3, .3, .14], blade: [.25, -.52, .82] } }, challenge: { R: { hand: [.1, .6, .4], blade: [0, .06, 1] } },
  ready: { R: { hand: [.27, .42, .02], blade: [.1, .5, .86] } }, commandSlouch: { R: { hand: [.31, .34, -.06], blade: [.4, -.5, -.6] } },
  commandDip: { R: { hand: [.34, .29, -.16], blade: [.25, -.38, -.86] } }, commandRaise: { R: { hand: [.25, .96, -.06], blade: [.14, 1, -.08], flat: [0, 0, 1] } },
  commandPoint: { R: { hand: [.1, .55, .46], blade: [0, .1, 1] } }, cheer: { R: { hand: [.21, .97, 0], blade: [.1, 1, .06], flat: [0, 0, 1] } },
  cheerWind: { R: { hand: [.33, .38, -.14], blade: [.8, -.12, .55] } }, overheadWind: { R: { hand: [.19, 1.09, -.03], blade: [-.99, .14, -.04], flat: [0, 1, 0] } }, overheadLift: { R: { hand: [.19, 1.08, -.03], blade: [-.68, .12, -.73], flat: [0, 1, 0] } },
  overheadHit: { R: { hand: [0, .43, .52], blade: [0, -.12, 1] } }, thrustWind: { R: { hand: [.27, .46, -.1], blade: [-.03, .05, 1] } },
  lunge: { R: { hand: [.08, .52, .55], blade: [0, .02, 1] } }, slamWind: { R: { hand: [0, .99, -.16], blade: [-.28, .14, -.95] } },
  slamHit: { R: { hand: [0, .2, .36], blade: [0, -.29, .957] } }, whipWind: { R: { hand: [.3, .4, -.24], blade: [.4, -.18, -.9] } },
  heroPose: { R: { hand: [.42, .84, -.04], blade: [.55, .8, -.2], flat: [0, 0, 1] } }, crouchLand: { R: { hand: [.36, .36, -.1], blade: [.5, .5, -.7] } },
};
const _fitted = new WeakMap();
/**
 * The pose library fitted to one figure: posesFor(fig).overheadWind. The library's arm angles are for a body 0.5 m
 * wide with a metre of blade; on a figure with broad shoulders, big pauldrons or a long weapon the same angles put the
 * weapon somewhere else (a mace past the ear, a long sword through a pauldron). posesFor aims each pose's weapon arm
 * again for this figure from AIMS (aimArm), and, where what it holds then touches its own body (cineBodies.js
 * heldClashes), tips the blade out and up in steps of 8 degrees until it is clear. Solved once per pose per figure.
 * The figure must be built and armed (fig.props.weapon) before the first use. Poses without an aim come back as they are.
 * A body that carries a thing somewhere of its own (the mace over a big pauldron, a long sword further out on the
 * shoulder) says so once: posesFor(fig, { aims: { shoulderArms: { R: { hand, blade } } } }), in the form of AIMS; every
 * later posesFor(fig) uses it. A pose whose arm reaches (REACHES: an order, a point, a thrust, a long hanging arm) is
 * fitted with reach() instead: the fist as far from this figure's shoulder as the pose says, so its elbow is as
 * straight on a giant as on a child; reaches: { pose: { R | L: reach options } } gives a figure its own.
 */
export function posesFor(fig, { aims: own = null, reaches = null } = {}) {
  let cache = _fitted.get(fig); if (!cache || own || reaches) _fitted.set(fig, cache = new Map());
  if (own) fig.userData.aims = own;
  if (reaches) fig.userData.reaches = reaches;
  return new Proxy(POSES, { get(target, name) {
    const pose = target[name], aims = fig?.userData?.aims?.[name] ?? AIMS[name], arms = fig?.userData?.reaches?.[name] ?? (fig?.userData?.aims?.[name] ? null : REACHES[name]); if (!pose || (!aims && !arms) || !fig?.poseFn) return pose;
    if (cache.has(name)) return cache.get(name);
    let out = { ...pose };
    for (const side of ['R', 'L']) {
      // an arm that reaches (REACHES): the fist from the shoulder, the elbow from how far; clear of the body as below
      const spec = arms?.[side];
      if (spec) {
        let sp = spec, keys = null;
        for (let n = 0; n < 5; n++) {
          keys = reach(fig, out, { side, ...sp });
          const r = resolve(fig, { x: 0, z: 0, yaw: 0, y: 0 }, { ...out, ...keys }); fig.poseFn(fig, { ...r, ...r.q, keepIn: true });
          if (!Array.isArray(sp.blade) || !fig.props?.weapon || !heldClashes(fig).some(c => c.hand === side)) break;
          const out1 = side === 'R' ? 1 : -1, c = Math.cos(.14), sn = Math.sin(.14), b = sp.blade;
          sp = { ...sp, blade: [b[0] * c + out1 * sn * .7, b[1] * c + sn * .7, b[2] * c] };
        }
        out = { ...out, ...keys }; continue;
      }
      const a = aims?.[side]; if (!a) continue;
      let blade = a.blade, keys = null;
      for (let n = 0; n < 5; n++) {
        keys = aimArm(fig, out, { side, hand: a.hand, blade, flat: a.flat });
        const r = resolve(fig, { x: 0, z: 0, yaw: 0, y: 0 }, { ...out, ...keys }); fig.poseFn(fig, { ...r, ...r.q, keepIn: true });
        if (!blade || !fig.props?.weapon || !heldClashes(fig).some(c => c.hand === side)) break;
        const out1 = side === 'R' ? 1 : -1, c = Math.cos(.14), sn = Math.sin(.14); // tip the blade out to its own side and up
        blade = [blade[0] * c + out1 * sn * .7, blade[1] * c + sn * .7, blade[2] * c];
      }
      out = { ...out, ...keys };
    }
    cache.set(name, out); return out;
  } });
}


/**
 * The acting check of a film (film/scripts/check-film-acting.mjs calls window.pilot.checkActing, which calls this).
 *   render(t): poses every body and the camera for time t · camera: the film's camera · duration, fps
 *   cast: the named actors to watch · groups: [[fig, ...], ...] bodies that must not move alike
 *   actions: [{ who: fig, tip: an Object3D at the weapon's tip (or the hand), at: the time the blow arrives, name,
 *              size: 'order' | 'hero' | 'blow' | 'leap' | a number (the size this beat is filmed at: SIZES),
 *              hero: true (a hero pose: it may stand 31 frames), show: false (the lens is not asked to see this one:
 *              a figure in the background of someone else's shot. Counted and printed, never silent),
 *              idle: true (a small move that is not a blow, a pump of a raised fist: not judged, but it ends the
 *              hold of the action before it) }]
 *   landings: [{ who: fig, at: the time of contact, name, spread: false (no X to show), blow: true (a landing that
 *              ends in a blow struck into the ground: it folds less), size: false | a number (0.5 by default) }]
 *   cuts: [t, ...] the times of the film's cuts (a hold is followed to the next cut) · skip: [[from, to], ...]
 *   stretches left out (a film that shows the fault on purpose, as a before and after)
 * Reports [{ kind, who, from, to, why }]; an entry with note: true (kind 'not-checked') is not a fault: it says what
 * the film asked the check not to look at. The numbers are the reference's (BODY_ACTING.md section 1), not floors:
 *   stiff     a named actor in view under 8 degrees off the vertical, limbs matching, head square, for over `stiff` s
 *   still     a named actor in view with nothing moving (head, hands, hips, chest, weapon: all under 0.1 cm a frame)
 *             for more than `still` frames (8): a statue. The reference has no principal frozen for a third of a second
 *   in-step   two of a group whose strides stay locked together (within 17 degrees of a cycle, the gap not changing),
 *             or whose standing poses are the same, for over `together` s
 *   sunk      a standing actor in view whose boot or knee is more than `sink` m (0.05) under its own ground
 *   no-wind   an action with under `wind` frames of anticipation, or whose anticipation is neither drawn back against
 *             the strike (10% of its length) nor a move of its own (10% of its length, in another direction)
 *   slow      an action whose strike takes more than `strike` frames (frames above 40% of its top speed)
 *   no-hold   an action that does not hold its pose after the strike (3 frames nearly still within the next 8)
 *   dead-hold an action whose pose then goes dead: weapon, head and free hand all under 0.5 cm a frame for more than
 *             `dead` frames (8) before the next action or cut
 *   long-hold an action whose pose stands more than `hold` frames (16: the reference's blows and orders hold 10, then
 *             move) without another move; an action declared hero: true, `heroHold` (31: the reference's one long
 *             hold, a hero pose with a weapon and a camera still travelling)
 *   unseen    an action whose weapon the lens sees under `seenMin` (0.85) of its length while it is held, whose
 *             actor's head or weapon hand is out of the picture, or more than `cover` (0.35) of whose body is behind
 *             another figure; a landing whose spread arms the lens sees under `seenMin` of
 *   small     an action that declares a size and is filmed under `sizeMin` (0.8) of it through its hold; a landing
 *             whose crouch is under 0.8 of 0.5 of the frame through its skid (the reference: 0.54-0.56)
 *   no-squash a landing out of a fall in which no knee bends `knee` degrees (100) or the hips stay above `hips`
 *             (0.45) of standing (the reference: past 100 degrees, hips about 0.4, the head at 0.45-0.5 of standing).
 *             A landing declared blow: true (it ends in a blow into the ground): `kneeBlow` (70) and `hipsBlow`
 *             (0.6); these two are a floor, not the reference's fold (frames 1151-1153), which is not measured yet
 *   bent-reach an action that presents its weapon along the arm (the weapon within `reachAlong` degrees, 60, of the line
 *             from shoulder to fist: a point, a raise, a thrust, a blow landed) and ends with that elbow bent more than
 *             `reachBend` degrees (25) through its hold. The reference's reaches end within 10-15 degrees of straight
 *             (shot 16 frames 1041-1056, shot 22 1301-1316, shot 18 1150, shot 19 1188-1203). A thrust (the fist driven
 *             away from the shoulder along the blade: the reach grows `thrustGrow`, 0.15 of the arm, in the strike)
 *             must also end with the forearm within `thrustLine` degrees (25) of the blade: arm and blade one line
 *             (shot 19's press: under 15); found from the fist's travel (within 25 degrees of the blade), or declared
 *             thrust: true | false. An action may declare reach: 'L' | 'R' | 'both' (an empty hand that points,
 *             punches or grabs: that arm must end straight) or reach: false (a guard: not judged, and printed)
 *   locked-elbow  a named actor in view whose elbow, bent more than `lockBent` degrees (30), stays within `lockSpan`
 *             degrees (12) while that fist travels more than `lockTravel` (1: a whole arm's length) about the chest
 *             inside `lockFrames` (12; every swing of the reference is done in 6): an arm swung from the shoulder like
 *             a bracket. In the reference a bent elbow belongs to a carry (the fist
 *             stays by the body: shot 16 frames 1030-1038 and 1058-1065) or is on its way open or shut at 25-45
 *             degrees a frame; an arm that travels is straight (shot 16: 1041-1056) or its elbow changes (a run: 15 to
 *             60-70 degrees every stride, shot 17). A hand the pose holds on something by IK (the second hand on a
 *             weapon, a hand on the ground) is not read: its elbow is whatever the distance asks
 *   frozen-elbow  (round 05, the user: "almost all character's elbow is always bent at the same degree all time") a named
 *             actor in view whose elbow stays within `frozenSpan` degrees (8) for more than `frozenBent` frames (60)
 *             while it is bent over `lockBent` (30), for more than `frozenAny` (90) at any angle, or for more than
 *             `frozenRun` (20) while it runs. The reference: a bent carry holds 9-18 frames within 5 degrees in an action
 *             shot (shot 16, 1030-1038; shot 12, 766-784) and about 50 in the line-up, where one arm leaves what it
 *             carries for a gesture inside 2.8 s (shot 7, 390-474); a hanging arm drifts 3-5 degrees over 85 frames
 *             (shot 7); no running elbow keeps its angle for a stride: both mace arms pump 10-30 to 60-90 degrees every
 *             8-16 frames (shots 17, 18). A hand held on something by IK, a body lying, sitting, kneeling, riding or in
 *             the air is not read
 *   snap      an action in which the elbow of the arm that acts opens or shuts more than `snap` degrees (70) in one
 *             frame, or that fist travels more than `snapFist` (1) arm's lengths about the chest in one frame: the arm
 *             is in one place and then in another (round 04's levelling: the fist stepped 116 cm, 1.4 arm's lengths,
 *             and where the picture has no motion blur that is a jump). The reference's fastest elbow is about 45
 *             degrees a frame (the punch of shot 22, frames 1299-1301) and its order swings the fist 1.7 arm's lengths
 *             in 6 frames; the library's 3-frame thrust peaks at 58 degrees and 0.4 of an arm
 *   overshoot an action that presents its weapon along the arm (or is declared a reach) whose arm swings more than
 *             `overshoot` degrees (12) past where it is four frames after it arrives (where act()'s spring is back on
 *             the pose), in the three frames between: a point that
 *             whips 15-20 degrees past its mark and back is not a point (act()'s `over`: .03-.06 for a straight arm
 *             with a blade on it; the default .12 is for a blow). The reference's raised arm stops within what the eye
 *             can read (shot 16, 1045-1052); what goes on moving there is the blade, behind the arm, never past it
 *   (unseen, round 05, the user: "the top third of the blade is above the frame while the sword is up, and the men behind
 *             are cut by the bottom edge") an action may declare inside: 0..1, the share of its weapon's length that
 *             must be inside the picture (the frame less its letterbox bars) through the hold, and with: [figures] that
 *             must be whole in the picture with it, head to feet. `weapon seen` is another thing: how much of the
 *             blade lies across the view, wherever the frame's edge is
 *   (bent-reach, round 05) also an EMPTY hand the film did not declare: thrown out from the body in the strike (its
 *             reach grows `thrownGrow`, 0.2 of the arm, in the 5 frames to the arrival, ending over 0.8 of the arm's
 *             length from the shoulder) and left bent more than `reachBend`: a push, a punch or a point that stops
 *             short. reach: false says it is a guard or a gesture
 *   (round 06, the user: "the arm is pointing up but the sword is tilted side ways as if the sword is going to fall out of
 *             the hand") what the fist HOLDS, against the forearm that holds it, on every frame from 8 before the arrival
 *             to 12 after, for an action whose actor has a weapon in the acting hand:
 *   loose-blade  over 3 frames or more in which the fist moves under `looseStep` (0.06 of the arm's length, 5 cm) a
 *             frame, the blade turns more than `looseTurn` degrees (12) against the forearm, each frame's turn under
 *             `looseDecay` (0.75) of the one before, and ends within 10 degrees of the forearm's line: a sword that
 *             turns in a fist that has stopped and slows into the arm's line (round 05's order: 16, 10, 7, 4 degrees a
 *             frame after the fist had stopped). The reference's turn of the hand (shot 16, frames 1045-1050) is even,
 *             15, 13, 12, 15, 18 degrees a frame, and ends 25-35 degrees PAST the forearm: not found. Also a beat that
 *             declares a cock (act()'s `cock`; the action's cock: its frames) whose turn is not even: a step under
 *             half the largest or over 45 degrees
 *   bent-wrist   an action on a straight elbow (under 20 degrees through the hold) that is a line (a thrust, or a
 *             weapon ONE hand presents along the arm, within `reachAlong` degrees of the line from shoulder to fist: a
 *             point, a sword at the sky, an arm thrown wide) whose blade is more than `wristStop` degrees (15) off the
 *             forearm on the frame the fist stops, or more than `wristHold` (10) on a later frame of the hold: arm and
 *             blade are one line WHEN THE FIST STOPS, and stay one. Not asked of a weapon two hands steer (a lift, a
 *             chop landed: the second hand is on it by IK), of an action that declares a cock, nor of reach: false;
 *             an action may declare across: true (a blade held across a straight arm on purpose: arms thrown wide
 *             in a shout): not asked, and printed
 *   off-plane    while the fist travels more than `travelStep` (0.24 of the arm's length, 20 cm) a frame with the blade
 *             more than 15 degrees off the forearm: more than `planeOut` (0.3) of what the blade is off by lies out of
 *             the plane the forearm turns in, or the blade is AHEAD of the fist's travel, for 2 frames running. Lag is
 *             behind the travel and in the plane of the swing. Asked of an action that declares lag: true (a beat
 *             with trail or cock: where the film asked the tool for lag); not of a thrust (its point leads)
 * A body pitched by `fly` is left alone only while it is in the air: on the ground with a pitch its boots are checked
 * (a leap that kept its pitch for 4 frames after contact stood 8-11 cm in the ground and passed, round 02).
 */
export async function auditActing({ render, camera, duration, cast = [], groups = [], actions = [], landings = [], cuts = [], from = 0, to = duration, fps = FPS,
  stiff = 2, together = 1, wind = 5, strike = 5, knee = 100, hips = .45, kneeBlow = 70, hipsBlow = .6, still = 8, dead = 8, hold = 16, heroHold = 31, seenMin = .85, sizeMin = .8, cover = .35, sink = .05, reachBend = 25, reachAlong = 60, thrustLine = 25, thrustGrow = .15, lockBent = 30, lockSpan = 12, lockTravel = 1, lockFrames = 12, frozenSpan = 8, frozenBent = 60, frozenAny = 90, frozenRun = 20, snap = 70, snapFist = 1, overshoot = 12, thrownGrow = .2, looseStep = .06, looseTurn = 12, looseDecay = .75, wristStop = 15, wristHold = 10, travelStep = .24, planeOut = .3, skip = [] } = {}) {
  const skipped = t => skip.some(([a, b]) => t >= a && t < b); // stretches that show a fault on purpose (a before/after)
  const found = [], shown = o => { for (let x = o; x; x = x.parent) if (x.visible === false) return false; return true; };
  const frustum = new T.Frustum(), inView = fig => { fig.chest.getWorldPosition(_c); return frustum.containsPoint(_c); };
  // a stretch stays open while it goes on; `val` (two runners' phase gap) must also stay put: two different cadences
  // that cross for a moment are not in step
  const open = new Map(), note = (key, kind, who, t, why, min, val = 0) => { const o = open.get(key); if (o && t - o.to < .25 && Math.abs(val - o.val) < .15) { o.to = t; } else { if (o && o.to - o.from >= min) found.push(o); open.set(key, { kind, who, from: t, to: t, why, min, val }); } };
  const sig = f => [f.torso.rotation.x, f.torso.rotation.y, f.torso.rotation.z, f.head.rotation.x, f.head.rotation.y, f.armL.rotation.x, f.armR.rotation.x, f.armL.rotation.z, f.armR.rotation.z, f.foreL.rotation.x, f.foreR.rotation.x, f.hips.position.y];
  const points = f => [f.head.localToWorld(new T.Vector3(0, .3, -.25)), f.handL.getWorldPosition(new T.Vector3()), f.handR.getWorldPosition(new T.Vector3()), f.hips.getWorldPosition(new T.Vector3()), f.chest.getWorldPosition(new T.Vector3()), ...(f.props?.tip ? [f.props.tip.getWorldPosition(new T.Vector3())] : [])];
  const last = new Map(), statue = new Map(), closeStatue = (name, o) => { if (o && Math.round((o.to - o.from) * fps) + 2 > still) found.push({ kind: 'still', who: name, from: o.from, to: o.to, why: `nothing moves 0.1 cm a frame for ${Math.round((o.to - o.from) * fps) + 2} frames (at most ${still})` }); statue.delete(name); };
  const step = 2 / fps; let n = 0;
  // an elbow that keeps one bent angle while its fist travels about the chest (round 04)
  // (inside a window of `lockFrames`: every swing of the reference is done in 6; a fist that drifts as far over a second is a carry shifting)
  const lock = new Map(), closeLock = key => { const o = lock.get(key); lock.delete(key); const h = o?.hit; if (h) found.push({ kind: 'locked-elbow', who: o.who, from: h.from, to: h.to, why: `the ${o.side === 'L' ? 'left' : 'right'} elbow stays at ${h.min.toFixed(0)}-${h.max.toFixed(0)}° while that fist travels ${(h.far / o.L * 100).toFixed(0)}% of the arm's length about the chest inside ${lockFrames} frames (a bent elbow within ${lockSpan}° while the fist travels over ${lockTravel * 100}%; the reference's long swings, 170% in 6 frames in shot 16, are on a straight arm: this arm swings from the shoulder like a bracket; let the elbow open as the fist goes out and fold as it comes in: cineActing reach())` }); };
  // (round 05, the user: "the top third of the blade is above the frame while the sword is up, and the men behind are cut
  // by the bottom edge") what is inside the picture: the frame less its letterbox bars (38 of 720 lines at the top and the bottom)
  const BARS = 1 - 2 * 38 / 720, inPicture_ = p => { const q = p.clone().project(camera); return q.z > -1 && q.z < 1 && Math.abs(q.x) <= 1 && Math.abs(q.y) <= BARS; };
  const insideOf = f => { const w = f.props?.weapon, tip = f.props?.tip; if (!w || !tip) return 1; const a = w.getWorldPosition(new T.Vector3()), b = tip.getWorldPosition(new T.Vector3()); let n = 0; for (let j = 0; j <= 12; j++) if (inPicture_(a.clone().lerp(b, j / 12))) n++; return n / 13; };
  const wholeIn = g => { g.updateMatrixWorld(true); return inPicture_(g.head.localToWorld(new T.Vector3(0, g.spec?.head?.size?.[1] ?? .6, 0))) && inPicture_(g.getWorldPosition(new T.Vector3())); };
  // an elbow that keeps one angle (round 05): the longest stretch in which it stays inside `frozenSpan` degrees
  const frozen = new Map(), closeFrozen = key => { const o = frozen.get(key); frozen.delete(key); if (o?.hit) found.push(o.hit); };
  const freeze = (key, f, k, t, e, running) => {
    let o = frozen.get(key); if (o && (Math.abs(t - o.last - step) > 1e-6 || o.running !== running)) { closeFrozen(key); o = null; }
    if (!o) frozen.set(key, o = { S: [], hit: null, running }); o.last = t; o.S.push({ t, e });
    let a = Infinity, b = -Infinity; const span = () => { a = Infinity; b = -Infinity; for (const q of o.S) { a = Math.min(a, q.e); b = Math.max(b, q.e); } return b - a; };
    if (span() > frozenSpan) { if (o.hit) { found.push(o.hit); o.hit = null; o.S = [o.S[o.S.length - 1]]; } else while (o.S.length > 1 && span() > frozenSpan) o.S.shift(); span(); }
    const n = Math.round((t - o.S[0].t) * fps), bent = a > lockBent, most = running ? frozenRun : bent ? frozenBent : frozenAny;
    const how = running ? ": a running arm pumps, 10-30° behind to 60-90 in front every stride, a weapon in its fist or not (the reference, shots 17 and 18): runStyle carry 'heavy', 'weapon', or weight: 1"
      : bent ? ': a carry breathes, shifts and is re-seated; the reference holds a bent elbow 9-18 frames in an action shot and about 50 in a line-up: idle({ carry }) with the gesture reseat, or a gesture of that arm'
        : ': even a hanging arm drifts; give it an idle (arms: 1) or something to do';
    if (n > most) o.hit = { kind: 'frozen-elbow', who: f.name, from: o.S[0].t, to: t, why: `the ${k === 'L' ? 'left' : 'right'} elbow stays at ${a.toFixed(0)}-${b.toFixed(0)}° for ${n} frames${running ? ' at a run' : ''} (within ${frozenSpan}° for at most ${most}${how})` };
  };
  for (let t = from; t <= to + 1e-9; t += step) {
    if (skipped(t)) { for (const [name, o] of statue) closeStatue(name, o); last.clear(); for (const key of [...lock.keys()]) closeLock(key); for (const key of [...frozen.keys()]) closeFrozen(key); continue; }
    render(t); camera.updateMatrixWorld(); frustum.setFromProjectionMatrix(_m.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    for (const f of cast) {
      if (!shown(f) || !f.chest) { closeStatue(f.name, statue.get(f.name)); last.delete(f); for (const k of ['L', 'R']) { closeLock(f.name + ' ' + k); closeFrozen(f.name + ' ' + k); } continue; }
      f.updateMatrixWorld(true);
      for (const k of ['L', 'R']) {
        const key = f.name + ' ' + k;
        // (a hand the pose holds on something by IK, the second hand on a haft, a hand on the ground, a hand on a staff, goes where that thing goes: its elbow is the distance's, not the film's to choose)
        if (!inView(f) || f.userData.gait?.['ik' + k]) { closeLock(key); closeFrozen(key); continue; }
        const m = armOf(f, k), at = f.chest.worldToLocal(m.fist.clone()); let o = lock.get(key);
        { const g0 = f.userData.gait ?? {}; if (g0.lie || g0.sit || g0.sitFloor || g0.kneel || g0.ride || f.userData.airborne || (g0.fly && f.userData.airborne !== false)) closeFrozen(key); else freeze(key, f, k, t, m.elbow, (g0.stride ?? 0) > .05); }
        if (o && (Math.abs(t - o.last - step) > 1e-6 || m.elbow <= lockBent)) { closeLock(key); o = null; }
        if (m.elbow <= lockBent) continue;
        if (!o) lock.set(key, o = { who: f.name, side: k, S: [], hit: null, L: armDims(f).L });
        o.last = t; o.S.push({ t, e: m.elbow, at, mv: o.S.length > 0 && at.distanceTo(o.S[o.S.length - 1].at) > .03 * o.L }); // (mv: the fist moved since the last sample)
        const span = () => { let a = Infinity, b = -Infinity; for (const q of o.S) { a = Math.min(a, q.e); b = Math.max(b, q.e); } return [a, b]; };
        while (o.S.length > 1 && (t - o.S[0].t > lockFrames / fps + 1e-6 || span()[1] - span()[0] > lockSpan)) o.S.shift();
        let far = 0; for (const q of o.S) far = Math.max(far, at.distanceTo(q.at));
        if (far >= lockTravel * o.L) { // (reported over the frames the fist is travelling in, not the whole window)
          const [a, b] = span(), mov = o.S.filter(q => q.mv), t0 = mov.length ? mov[0].t - step : o.S[0].t, t1 = mov.length ? mov[mov.length - 1].t : t;
          if (o.hit) { o.hit.to = Math.max(o.hit.to, t1); o.hit.min = Math.min(o.hit.min, a); o.hit.max = Math.max(o.hit.max, b); o.hit.far = Math.max(o.hit.far, far); } else o.hit = { from: t0, to: t1, min: a, max: b, far, seen: t };
          o.hit.seen = t; }
        else if (o.hit && t - o.hit.seen > 4 / fps) { const keep = o.S, L = o.L; closeLock(key); lock.set(key, { who: f.name, side: k, S: keep, hit: null, L, last: t }); }
      }
      const g = f.userData.gait ?? {};
      // (a pitched body is left alone while it is in the air; one posed through resolve() says when it is: on the ground its boots are checked)
      const flying = g.fly && f.userData.airborne !== false;
      if ((g.stride ?? 0) > .05 || g.lie || g.sit || g.sitFloor || g.kneel || flying || g.ride || f.userData.airborne || !inView(f)) { closeStatue(f.name, statue.get(f.name)); last.delete(f); continue; }
      const m = measure(f);
      if (m.stiff) note('stiff ' + f.name, 'stiff', f.name, t, `upright (${m.lean.toFixed(0)}° lean), arms ${m.arms.toFixed(0)}° and legs ${m.legs.toFixed(0)}° apart, head ${m.head.toFixed(0)}° off`, stiff);
      if (m.sunk > sink) note('sunk ' + f.name, 'sunk', f.name, t, `a boot or a knee ${(m.sunk * 100).toFixed(0)} cm under the ground (at most ${sink * 100})`, 0);
      // a statue: nothing of it moved a millimetre a frame since the last sample
      const P = points(f), was = last.get(f); last.set(f, { P, t });
      if (was && Math.abs(t - was.t - step) < 1e-6) {
        let d = 0; for (let k = 0; k < P.length; k++) d = Math.max(d, P[k].distanceTo(was.P[k]));
        const o = statue.get(f.name);
        if (d < .001 * step * fps) { if (o) o.to = t; else statue.set(f.name, { from: was.t, to: t }); } else closeStatue(f.name, o);
      } else closeStatue(f.name, statue.get(f.name));
    }
    for (const G of groups) for (let i = 0; i < G.length; i++) for (let j = i + 1; j < G.length; j++) {
      const a = G[i], b = G[j]; if (!shown(a) || !shown(b)) continue;
      const ga = a.userData.gait ?? {}, gb = b.userData.gait ?? {}, moving = (ga.stride ?? 0) > .05 && (gb.stride ?? 0) > .05 && ga.legL === undefined && gb.legL === undefined;
      if (moving) { const g = wrap((ga.phase ?? 0) - (gb.phase ?? 0)), d = Math.abs(g); if (d < .3) note(`step ${a.name} ${b.name}`, 'in-step', `${a.name} and ${b.name}`, t, `strides ${(d * DEG).toFixed(0)}° of a cycle apart`, together, g); }
      else if (!(ga.stride > .05) && !(gb.stride > .05)) { const A = sig(a), B = sig(b); let d = 0; for (let k = 0; k < A.length; k++) d = Math.max(d, Math.abs(A[k] - B[k])); if (d < .03) note(`pose ${a.name} ${b.name}`, 'in-step', `${a.name} and ${b.name}`, t, 'the same pose, moving together', together); }
    }
    if (++n % 40 === 0) await new Promise(r => setTimeout(r, 0));
  }
  for (const [name, o] of statue) closeStatue(name, o);
  for (const key of [...lock.keys()]) closeLock(key);
  for (const key of [...frozen.keys()]) closeFrozen(key);
  for (const o of open.values()) if (o.to - o.from >= o.min) found.push(o);
  const sorted = [...actions].sort((a, b) => a.at - b.at);
  for (const A of sorted) {
    if (A.at < from || A.at > to || skipped(A.at) || A.idle) continue;
    // the pose is followed until the same actor's next action winds up, the next cut, or 60 frames
    const next = sorted.find(B => B.who === A.who && B.at > A.at + 1e-6), cut = cuts.find(c => c > A.at + 1e-6) ?? duration;
    const N0 = 30, N1 = Math.max(10, Math.min(60, Math.floor((Math.min(cut, duration, next ? next.at - 12 / fps : Infinity) - A.at) * fps) - 1));
    const P = [], Hd = [], Fh = [], free = A.who.props?.weapon?.parent === A.who.handL ? A.who.handR : A.who.handL; let see = 1, headIn = true, gone = 0; const lens = []; let coverBy = null;
    const wSide = A.who.props?.weapon?.parent === A.who.handL ? 'L' : 'R', arms = { L: [], R: [] }, ext = [];
    for (let i = -N0; i <= N1; i++) {
      render(A.at + i / fps); A.who.updateMatrixWorld(true); P.push((A.tip ?? A.who.handR).getWorldPosition(new T.Vector3()));
      Hd.push(A.who.head.localToWorld(new T.Vector3(0, .3, -.25))); Fh.push(free.getWorldPosition(new T.Vector3()));
      if (A.who.armR && i >= -8 && i <= 12) { const mR = armOf(A.who, 'R'), mL = armOf(A.who, 'L'); if (i >= 1 && i <= 6) { arms.R.push(mR); arms.L.push(mL); } ext.push({ i, e: (wSide === 'R' ? mR : mL).extend, fist: (wSide === 'R' ? mR : mL).fist, tip: P[P.length - 1], R: mR, L: mL, at: { R: A.who.chest.worldToLocal(mR.fist.clone()), L: A.who.chest.worldToLocal(mL.fist.clone()) }, ik: { L: !!A.who.userData.gait?.ikL, R: !!A.who.userData.gait?.ikR } }); }
      if (camera && i > 0 && !gone) { camera.updateMatrixWorld(); frustum.setFromProjectionMatrix(_m.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)); if (!inView(A.who) || !shown(A.who)) gone = P.length - 1; }
      if (A.show !== false && i >= 2 && i <= Math.min(N1, 10) && camera && !gone) { const sn = seen(A.who, camera), fr = framed(A.who, camera, cast); lens.push({ i, weapon: sn.weapon ?? 1, headIn: sn.headIn, size: fr.size, covered: fr.covered, by: fr.by, handIn: fr.handIn ? 1 : 0, inside: A.inside !== undefined ? insideOf(A.who) : 1, cut: (A.with ?? []).filter(g => shown(g) && !wholeIn(g)).map(g => g.name) }); }
    }
    if (gone) { P.length = Hd.length = Fh.length = Math.max(N0 + 4, gone); } // (out of the picture: nobody sees the rest of the hold)
    const beat = strikeProfile(P, N0);
    const who = A.who.name, name = A.name ?? 'action', at = A.at;
    // what the lens has of it is read while the pose stands (frames 2 to 10 after the arrival, or to the end of the hold
    // when the next move starts sooner: the reference's order is held 10 frames and the next wind-up is not the pose)
    const held = lens.filter(o => o.i <= Math.max(4, beat.holdFrames)), sizes = held.map(o => o.size), covers = held.map(o => o.covered), hands = held.map(o => o.handIn);
    for (const o of held) { see = Math.min(see, o.weapon); headIn &&= o.headIn; if (o.covered > cover) coverBy = o.by; }
    if (beat.strike > strike) found.push({ kind: 'slow', who, from: at, to: at, why: `${name}: the strike takes ${beat.strike} frames (at most ${strike})` });
    // an anticipation: long enough, and either drawn back against the strike or a move of its own in another direction
    if (beat.wind < wind || (beat.back < .1 && (beat.prep < .1 || beat.same > .7))) found.push({ kind: 'no-wind', who, from: at, to: at, why: `${name}: ${beat.wind} frames of anticipation (at least ${wind}), drawn back ${(beat.back * 100).toFixed(0)}% of the strike, ${(beat.prep * 100).toFixed(0)}% of its length travelled${beat.same > .7 ? ' the same way as the strike' : ''}` });
    if (!beat.held && !(gone && gone < N0 + 12)) found.push({ kind: 'no-hold', who, from: at, to: at, why: `${name}: the pose is not held after the strike` }); // (an actor who leaves the picture within 12 frames: the hold is not seen, and not judged)
    // the arm at the end of it (round 04): a weapon presented along the arm, or an arm declared a reach, ends straight
    if (A.reach !== false && arms.R.length) {
      const midOf = (list, key) => { const a = list.map(o => o[key]).filter(x => x !== undefined).sort((x, y) => x - y); return a.length ? a[Math.floor(a.length / 2)] : undefined; };
      const upTo = Math.max(3, Math.min(6, beat.holdFrames)), sides = A.reach === 'both' ? ['L', 'R'] : A.reach === 'L' || A.reach === 'R' ? [A.reach] : A.who.props?.weapon ? [wSide] : [];
      // (round 05) an empty hand the film did not declare, thrown out in the strike and left bent
      const at4 = ext.find(o => o.i === -4), at1 = ext.find(o => o.i === 1), thrown = [];
      if (A.reach === undefined && at4 && at1) for (const k of ['L', 'R']) {
        if (sides.includes(k) || at1.ik[k] || at4.ik[k] || A.who['hand' + k].children.some(c => c.visible !== false && (c.isMesh || c.children.length))) continue;
        if (at1[k].extend - at4[k].extend >= thrownGrow && at1[k].extend > .8) thrown.push(k);
      }
      for (const k of [...sides, ...thrown]) {
        if (A.cock && k === wSide) continue; // (round 06: a sword cocked beside the head is folded by design; what the check reads of it is its turn, below)
        const list = arms[k].slice(0, upTo), bend = midOf(list, 'elbow'), along = midOf(list, 'along'), line = midOf(list, 'line'), declared = A.reach === k || A.reach === 'both';
        // a thrust: in the strike the fist is driven away from the shoulder, along the blade
        const e0 = ext.find(o => o.i === -4), e1 = ext.find(o => o.i === 1); let thrust = false;
        if (k === wSide && e0 && e1 && e1.e - e0.e >= thrustGrow && line !== undefined) { const go = e1.fist.clone().sub(e0.fist), bl = e1.tip.clone().sub(e1.fist); thrust = A.thrust !== false && go.length() > .1 && bl.length() > .1 && go.angleTo(bl) * DEG < 25; }
        if (A.thrust === true && k === wSide) thrust = true;
        const flung = thrown.includes(k), presents = declared || thrust || flung || (along !== undefined && along < reachAlong);
        // (round 05) the fist's longest step in one frame, about the chest: over an arm's length the arm is in one place and then in another
        { let jump = 0, j0 = 0; const armL = armDims(A.who).L; for (let j = 1; j < ext.length; j++) { if (ext[j].ik[k] || ext[j - 1].ik[k] || ext[j].i > 3) continue; const d = ext[j].at[k].distanceTo(ext[j - 1].at[k]) / armL; if (d > jump) { jump = d; j0 = ext[j].i; } }
          if (jump > snapFist) found.push({ kind: 'snap', who, from: at + (j0 - 1) / fps, to: at + j0 / fps, why: `${name}: the ${k === 'L' ? 'left' : 'right'} fist travels ${(jump * 100).toFixed(0)}% of the arm's length about the chest in one frame (at most ${snapFist * 100}%; the reference's order swings 170% in 6 frames, about 45% in its fastest): the arm is in one place and then in another; give the move more frames, or a shorter way round` }); }
        // (round 05) the elbow's fastest frame, and how far the arm swings past where it comes to rest
        if (presents) {
          let fast = 0, f0 = 0; for (let j = 1; j < ext.length; j++) { if (ext[j].ik[k] || ext[j - 1].ik[k]) continue; const dE = Math.abs(ext[j][k].elbow - ext[j - 1][k].elbow); if (ext[j].i <= 3 && dE > fast) { fast = dE; f0 = ext[j].i; } }
          if (fast > snap) found.push({ kind: 'snap', who, from: at + (f0 - 1) / fps, to: at + f0 / fps, why: `${name}: the ${k === 'L' ? 'left' : 'right'} elbow goes ${fast.toFixed(0)}° in one frame (at most ${snap}; the reference's fastest is about 45° a frame, the punch of shot 22): give the strike 3 frames or more` });
          const rest = beat.holdFrames >= 4 ? ext.find(o => o.i === 4) : null, dirOf = o => o[k].fist.clone().sub(o[k].shoulder).normalize();
          if (rest && !rest.ik[k]) { let past = 0; for (const o of ext) if (o.i >= 1 && o.i <= 3) past = Math.max(past, dirOf(o).angleTo(dirOf(rest)) * DEG);
            if (past > overshoot) found.push({ kind: 'overshoot', who, from: at, to: at + 3 / fps, why: `${name}: the ${k === 'L' ? 'left' : 'right'} arm swings ${past.toFixed(0)}° past where it comes to rest in the three frames after it arrives (at most ${overshoot}): a point that whips past its mark is not a point. act()'s over: .03-.06 for a straight arm with a blade on it` }); }
        }
        if (presents && bend > reachBend) found.push({ kind: 'bent-reach', who, from: at, to: at + upTo / fps, why: `${name}: ${thrust ? 'a thrust' : declared ? 'a reach' : flung ? 'an empty hand thrown out from the body (not declared: reach: false if it is a guard or a gesture)' : `the weapon is held out along the arm (${along.toFixed(0)}° off the line from shoulder to fist)`} that ends with the ${k === 'L' ? 'left' : 'right'} elbow bent ${bend.toFixed(0)}° through the hold (at most ${reachBend}: the reference's reaches end within 10-15° of straight). Put the fist further from the shoulder (cineActing reach(): extend 1), not the blade further round the wrist` });
        else if (thrust && line > thrustLine) found.push({ kind: 'bent-reach', who, from: at, to: at + upTo / fps, why: `${name}: a thrust that ends with the forearm ${line.toFixed(0)}° off the blade (at most ${thrustLine}: arm and blade one line; reach(..., { blade: 'arm' }))` });
      }
    }
    // (round 06) what the fist holds, against the forearm that holds it
    if (A.who.props?.weapon && A.who.props.weapon.parent === A.who['hand' + wSide] && ext.length > 2) {
      const k = wSide, armL = armDims(A.who).L * (A.who.baseScale ?? 1), still = looseStep * armL, far = travelStep * armL, side = k === 'L' ? 'left' : 'right';
      const rel = o => o[k].blade.clone().applyQuaternion(o[k].foreQ.clone().invert());
      const S = []; // one entry a frame: the blade's turn against the forearm, the fist's step in the world
      for (let j = 1; j < ext.length; j++) { const o = ext[j], p = ext[j - 1]; if (o.i !== p.i + 1 || !o[k].blade || !p[k].blade || o.ik[k] || p.ik[k]) continue;
        S.push({ i: o.i, turn: rel(o).angleTo(rel(p)) * DEG, step: o[k].fist.distanceTo(p[k].fist), line: o[k].line, o, p }); }
      // a thrust (its point leads: not asked to lag)
      const e0 = ext.find(o => o.i === -4), e1 = ext.find(o => o.i === 1); let thrust = A.thrust === true;
      if (!thrust && A.thrust !== false && e0 && e1 && e1.e - e0.e >= thrustGrow) { const go = e1.fist.clone().sub(e0.fist), bl = e1.tip.clone().sub(e1.fist); thrust = go.length() > .1 && bl.length() > .1 && go.angleTo(bl) * DEG < 25; }
      // loose-blade: the blade goes on turning in a fist that has stopped, slowing into the arm's line
      for (let a = 0; a < S.length; a++) {
        if (S[a].i < 0 || S[a].step >= still || S[a].turn < 1 || (a > 0 && S[a - 1].i === S[a].i - 1 && S[a - 1].step < still && S[a].turn < looseDecay * S[a - 1].turn)) continue; // (a run is read from its first frame)
        let b = a, sum = S[a].turn; while (b + 1 < S.length && S[b + 1].i === S[b].i + 1 && S[b + 1].step < still && S[b + 1].turn < looseDecay * S[b].turn) { b++; sum += S[b].turn; }
        if (b - a + 1 >= 3 && sum > looseTurn && S[b].line < 10) { found.push({ kind: 'loose-blade', who, from: at + (S[a].i - 1) / fps, to: at + S[b].i / fps, why: `${name}: the blade turns ${S.slice(a, b + 1).map(q => q.turn.toFixed(0)).join(', ')}° a frame against the ${side} forearm while that fist moves under ${(still * 100).toFixed(0)} cm a frame, slowing into the arm's line (${S[b].line.toFixed(0)}° off it at the end): a sword that turns in a fist that has stopped reads as one falling out of the hand. What a still fist holds does not turn against the forearm; a turn of the hand is a move at an even rate that ends past the arm's line (act()'s cock), and lag is for travel (trail)` }); break; }
      }
      // ... and a turn of the hand that was declared (a cock): even
      if (A.cock) { const C = S.filter(q => q.i >= 1 && q.i < A.cock) /* (the whole frames of the turn: its first and its last are part frames when the arm has a lead) */, most = Math.max(0, ...C.map(q => q.turn)), least = Math.min(...C.map(q => q.turn));
        if (C.length >= 3 && (least < .5 * most || most > 45)) found.push({ kind: 'loose-blade', who, from: at, to: at + A.cock / fps, why: `${name}: the cock's turn is not even: ${C.map(q => q.turn.toFixed(0)).join(', ')}° a frame against the ${side} forearm (no step under half the largest, none over 45; the reference: 15, 13, 12, 15, 18)` }); }
      // bent-wrist: a point, a thrust, a sword at the sky on a straight arm: the blade is in line when the fist stops
      if (A.reach !== false && !A.cock && !A.across && arms[k].length) {
        const mid = key => { const a = arms[k].slice(0, 6).map(o => o[key]).filter(x => x !== undefined).sort((x, y) => x - y); return a.length ? a[Math.floor(a.length / 2)] : undefined; };
        const stop = S.find(q => q.i >= 0 && q.step < still), sAt = stop ? stop.i - 1 : null, o0 = sAt === null ? null : ext.find(o => o.i === sAt), hold = stop ? S.filter(q => q.i > sAt && q.i <= sAt + Math.max(3, Math.min(8, beat.holdFrames))) : [];
        // (a line: a thrust, or a weapon one hand presents along the arm; a weapon steered by two hands, a lift, a chop landed, is held across the arms and is not one)
        const other = k === 'L' ? 'R' : 'L', two = ext.filter(o => o.i >= 1 && o.i <= 4).some(o => o.ik[other]), isLine = thrust || (!two && (mid('along') ?? 90) < reachAlong);
        if (isLine && (mid('elbow') ?? 90) < 20) {
          const later = [...hold].sort((x, y) => y.line - x.line)[0];
          if (o0?.[k].line > wristStop) found.push({ kind: 'bent-wrist', who, from: at + sAt / fps, to: at + sAt / fps, why: `${name}: the blade is ${o0[k].line.toFixed(0)}° off the ${side} forearm on the frame the fist stops (at most ${wristStop}): on a straight arm the blade arrives with the arm, arm and blade one line. No trail on a point, a thrust or a sword at the sky; pointArm, thrustArm` });
          else if (later && later.line > wristHold) found.push({ kind: 'bent-wrist', who, from: at + later.i / fps, to: at + later.i / fps, why: `${name}: the blade is ${later.line.toFixed(0)}° off the ${side} forearm ${later.i - sAt} frames after the fist has stopped (at most ${wristHold} through the hold): what lives in the hold of a straight arm is the arm and the body (give, the breath), never the blade against the arm` });
        }
      }
      // off-plane: while the fist travels, what the blade is off by lies behind the travel, in the plane of the swing
      if (!thrust && A.lag) { let runP = 0, runA = 0; // (asked where the film asked the tool for lag: a beat with trail or cock)
        for (const q of S) {
          if (q.i < -6 || q.i > 0 || q.step < far || q.line < 15) { runP = runA = 0; continue; }
          const fore = q.o[k].fore, off = q.o[k].blade.clone().addScaledVector(fore, -q.o[k].blade.dot(fore)).normalize(), go = q.o[k].fist.clone().sub(q.p[k].fist), across = go.clone().addScaledVector(fore, -go.dot(fore));
          let pn = new T.Vector3().crossVectors(q.p[k].fore, fore); if (pn.length() < 2e-3) pn = new T.Vector3().crossVectors(fore, go); pn.normalize();
          const out = 1 - Math.sqrt(Math.max(0, 1 - off.dot(pn) ** 2)), ahead = across.length() > .25 * go.length() && off.dot(across.normalize()) > .5;
          runP = out > planeOut ? runP + 1 : 0; runA = ahead ? runA + 1 : 0;
          if (runP >= 2 || runA >= 2) { found.push({ kind: 'off-plane', who, from: at + (q.i - 2) / fps, to: at + q.i / fps, why: `${name}: while the ${side} fist travels ${(q.step * 100).toFixed(0)} cm a frame the blade is ${q.line.toFixed(0)}° off the forearm and ${runA >= 2 ? 'AHEAD of the fist\'s travel' : `${(out * 100).toFixed(0)}% of that lies out of the plane the forearm turns in (at most ${planeOut * 100}%)`}: a blade lags behind the travel, in the plane of the swing. Write the wind-up's blade along the arm or hanging in that plane (holdBlade), and turn the hand in the world (act()'s swing)` }); break; }
        }
      }
    }
    // the hold: does it go dead, does it stand too long, does the lens see it
    let run = 0, worst = 0, worstAt = 0;
    for (let i = N0 + 3; i < Math.min(P.length, N0 + 4 + beat.holdFrames); i++) { const v = Math.max(P[i].distanceTo(P[i - 1]), Hd[i].distanceTo(Hd[i - 1]), Fh[i].distanceTo(Fh[i - 1])); run = v < .005 ? run + 1 : 0; if (run > worst) { worst = run; worstAt = i; } }
    if (worst > dead) found.push({ kind: 'dead-hold', who, from: at + (worstAt - worst - N0) / fps, to: at + (worstAt - N0) / fps, why: `${name}: weapon, head and free hand all move under 0.5 cm a frame for ${worst} frames (at most ${dead}): give the pose something that goes on moving, or end it in a move` });
    const most = A.hero ? heroHold : hold, mid = a => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
    if (beat.holdFrames > most) found.push({ kind: 'long-hold', who, from: at, to: at + beat.holdFrames / fps, why: `${name}: the pose stands ${beat.holdFrames} frames (at most ${most}${A.hero ? ' for a hero pose' : '; the reference\'s blows hold 10, then move; a hero pose, declared hero: true, ' + heroHold})` });
    if (A.show !== false && camera) {
      // (round 05: an action whose declared tip is not on the weapon, an empty hand that pushes or grabs, is not asked to show the weapon's length)
      const tipOnWeapon = !A.tip || !A.who.props?.weapon || (() => { for (let x = A.tip; x; x = x.parent) if (x === A.who.props.weapon) return true; return false; })();
      if (tipOnWeapon && see < seenMin) found.push({ kind: 'unseen', who, from: at, to: at, why: `${name}: the lens sees ${see.toFixed(2)} of the weapon's length in the hold (at least ${seenMin}): turn the blade across the view or move the camera` });
      if (!headIn) found.push({ kind: 'unseen', who, from: at, to: at, why: `${name}: the actor's head is out of the picture in the hold` });
      // (round 05) what the film declared must be inside the picture with the pose: the weapon's length, and other figures whole
      if (A.inside !== undefined && held.length) { const least = Math.min(...held.map(o => o.inside)); if (least < A.inside - .04) found.push({ kind: 'unseen', who, from: at, to: at, why: `${name}: ${(least * 100).toFixed(0)}% of the weapon's length is inside the picture in the hold (declared inside: ${A.inside}): the frame's edge cuts the blade. Find the lens for it: frameFor(fig, { weapon: 1 }), and do not tilt for the sword` }); }
      { const cutBy = [...new Set(held.flatMap(o => o.cut))]; if (cutBy.length) found.push({ kind: 'unseen', who, from: at, to: at, why: `${name}: ${cutBy.join(', ')} ${cutBy.length > 1 ? 'are' : 'is'} cut by the frame's edge while the pose is held (declared with: [...], head to feet inside the picture): frameFor(fig, { also: them })` }); }
      if (hands.length && hands.reduce((a, b) => a + b, 0) < hands.length / 2) found.push({ kind: 'unseen', who, from: at, to: at, why: `${name}: the weapon hand is out of the picture for most of the hold (the blade may leave the frame; the fist may not)` });
      if (covers.length && mid(covers) > cover) found.push({ kind: 'unseen', who, from: at, to: at, why: `${name}: ${(mid(covers) * 100).toFixed(0)}% of the actor is behind ${coverBy ?? 'another figure'} in the hold (at most ${cover * 100}%): film it from the actor's side` });
      const want = typeof A.size === 'number' ? A.size : SIZES[A.size];
      if (want && sizes.length && mid(sizes) < sizeMin * want) found.push({ kind: 'small', who, from: at, to: at, why: `${name}: the figure is ${(mid(sizes) * 100).toFixed(0)}% of the frame's height in the hold (${typeof A.size === 'string' ? `${A.size === 'order' ? 'an' : 'a'} ${A.size}` : 'this beat'}: ${(want * 100).toFixed(0)}%, at least ${(sizeMin * want * 100).toFixed(0)}%): bring the lens in` });
    }
  }
  for (const Ld of landings) {
    if (Ld.at < from || Ld.at > to || skipped(Ld.at)) continue;
    let bend = 0, hip = 9;
    for (let i = 0; i <= 8; i++) { render(Ld.at + i / fps); const m = measure(Ld.who); bend = Math.max(bend, m.kneeL, m.kneeR); hip = Math.min(hip, m.hip); }
    const kn = Ld.blow ? kneeBlow : knee, hp = Ld.blow ? hipsBlow : hips;
    if (bend < kn || hip > hp) found.push({ kind: 'no-squash', who: Ld.who.name, from: Ld.at, to: Ld.at, why: `${Ld.name ?? 'landing'}: knees bend ${bend.toFixed(0)}° (at least ${kn}), hips at ${(hip * 100).toFixed(0)}% of standing (at most ${hp * 100}%)${Ld.blow ? '' : ': the reference lands past 100° with the hips at 0.4'}` });
    if (Ld.spread !== false && camera) { let best = 0; for (let i = -7; i <= -3; i++) { render(Ld.at + i / fps); best = Math.max(best, seen(Ld.who, camera).arms); } if (best < seenMin) found.push({ kind: 'unseen', who: Ld.who.name, from: Ld.at, to: Ld.at, why: `${Ld.name ?? 'landing'}: the lens sees ${best.toFixed(2)} of the spread of the arms in the fall (at least ${seenMin})` }); }
    const want = Ld.size === false || !camera ? 0 : typeof Ld.size === 'number' ? Ld.size : Ld.blow ? 0 : SIZES.landing;
    if (want) { // the crouch through the skid: frames 3 to 9 after contact
      const sz = []; for (let i = 3; i <= 9; i++) { render(Ld.at + i / fps); sz.push(framed(Ld.who, camera).size); } sz.sort((a, b) => a - b); const m = sz[Math.floor(sz.length / 2)];
      if (m < sizeMin * want) found.push({ kind: 'small', who: Ld.who.name, from: Ld.at, to: Ld.at + 9 / fps, why: `${Ld.name ?? 'landing'}: the crouch is ${(m * 100).toFixed(0)}% of the frame's height through the skid (the reference: 54-56%; at least ${(sizeMin * want * 100).toFixed(0)}%): the squash is the point of a landing, bring the lens in` });
    }
  }
  // what the film asked the check not to look at: said, never silent
  const folded = sorted.filter(A => A.reach === false && !A.idle && A.at >= from && A.at <= to && !skipped(A.at));
  if (folded.length) found.push({ kind: 'not-checked', note: true, who: [...new Set(folded.map(A => A.who.name))].join(', '), from: folded[0].at, to: folded[folded.length - 1].at, why: `${folded.length} actions are declared reach: false (a guard, a carry), so their elbows are not asked to end straight (${folded.map(A => A.name ?? 'action').join(', ')})` });
  const crossed = sorted.filter(A => A.across && !A.idle && A.at >= from && A.at <= to && !skipped(A.at));
  if (crossed.length) found.push({ kind: 'not-checked', note: true, who: [...new Set(crossed.map(A => A.who.name))].join(', '), from: crossed[0].at, to: crossed[crossed.length - 1].at, why: `${crossed.length} actions are declared across: true (a blade held across a straight arm on purpose), so their blades are not asked to be in the arm's line (${crossed.map(A => A.name ?? 'action').join(', ')})` });
  const hidden = sorted.filter(A => A.show === false && !A.idle && A.at >= from && A.at <= to && !skipped(A.at));
  if (hidden.length) found.push({ kind: 'not-checked', note: true, who: [...new Set(hidden.map(A => A.who.name))].join(', '), from: hidden[0].at, to: hidden[hidden.length - 1].at, why: `${hidden.length} of ${sorted.filter(A => !A.idle && A.at >= from && A.at <= to && !skipped(A.at)).length} actions are declared show: false, so the lens is not asked to see them (${hidden.map(A => A.name ?? 'action').join(', ')})` });
  const unsized = sorted.filter(A => A.show !== false && !A.idle && A.size === undefined && A.at >= from && A.at <= to && !skipped(A.at));
  if (unsized.length) found.push({ kind: 'not-checked', note: true, who: [...new Set(unsized.map(A => A.who.name))].join(', '), from: unsized[0].at, to: unsized[unsized.length - 1].at, why: `${unsized.length} actions declare no size, so how big they are filmed is not checked (${unsized.map(A => A.name ?? 'action').join(', ')})` });
  return found.sort((a, b) => a.from - b.from).map(({ min, val, ...o }) => o);
}
/**
 * The timing of a blow from the weapon tip's positions, one a frame, with the arrival at index `at`:
 * { strike (frames faster than 40% of the top speed, around the fastest), wind (frames from the first move to the start
 * of the strike), back (how far the tip was drawn back against the strike's direction, as a share of the strike's
 * length), prep (how far the tip travelled in the anticipation, as a share of the strike's length), same (the way that
 * travel went against the strike's: 1 the same way, -1 straight back), held (3 frames under a quarter of the top speed
 * within 8 frames after), peak (index of the fastest frame), top (m per frame), and as a viewer counts them: rise (frames
 * of travel in the anticipation), topHeld (frames nearly still before the strike), holdFrames (frames the pose stands
 * after the arrival: the tip within a fifth of the strike's length, 0.15-0.6 m, of where it came to rest (a held pose
 * drifts, sinks and breathes: that is still the pose), to the end of the
 * positions given) }.
 */
export function strikeProfile(P, at) {
  const v = P.map((p, i) => i ? p.distanceTo(P[i - 1]) : 0);
  let peak = Math.max(1, at - 6); for (let i = Math.max(1, at - 6); i <= Math.min(v.length - 1, at + 3); i++) if (v[i] > v[peak]) peak = i;
  const top = v[peak]; let a = peak, b = peak;
  while (a > 1 && v[a - 1] > .4 * top) a--; while (b < v.length - 1 && v[b + 1] > .4 * top) b++;
  const dir = P[b].clone().sub(P[a - 1]), len = dir.length() || 1; dir.divideScalar(len);
  // the anticipation: back from the strike's start to the first frame the tip moved at all
  let first = a - 1, back = 0, still = 0, prep = 0;
  for (let i = a - 1; i >= 1; i--) { if (v[i] > .03 * top) { first = i - 1; still = 0; } else if (++still > 12) break; back = Math.max(back, P[i - 1].clone().sub(P[a - 1]).dot(dir) / len); }
  for (let i = first + 1; i <= a - 1; i++) prep += v[i];
  // the way the preparation went, against the way of the strike: 1 the same way (one long move), -1 straight back
  const w = P[a - 1].clone().sub(P[first]), same = w.length() > 1e-6 ? w.normalize().dot(dir) : 0;
  let held = false, run = 0;
  for (let i = b + 1; i < Math.min(v.length, b + 10); i++) { run = v[i] < .25 * top ? run + 1 : 0; if (run >= 3) held = true; }
  // as a viewer counts it: frames nearly still at the top just before the strike, frames of travel up to that, and
  // frames the pose stays (under a quarter of the top speed) after the arrival
  let s0 = a; while (s0 > 1 && v[s0 - 1] > .1 * top) s0--;
  let topHeld = 0; for (let i = s0 - 1; i > 0 && v[i] < .06 * top; i--) topHeld++;
  let rise = 0; for (let i = s0 - 1 - topHeld; i > 0 && v[i] >= .06 * top; i--) rise++;
  let h0 = b + 1; while (h0 < Math.min(v.length, b + 6) && v[h0] >= .25 * top) h0++; // (past the spring of the overshoot)
  // (the pose stands from the arrival, through the spring of the overshoot, for as long as the tip stays near the place it comes to rest)
  let r0 = Math.min(b + 1, P.length - 1); while (r0 < Math.min(P.length - 1, b + 10) && v[r0] > Math.max(.03, .03 * top)) r0++;
  const near = clamp(.2 * len, .15, .6); let holdFrames = r0 - (b + 1); for (let i = r0; i < v.length && P[i].distanceTo(P[r0]) < near; i++) holdFrames++;
  return { strike: b - a + 1, wind: (a - 1) - first, back, prep: prep / len, same, held, peak, top, rise, topHeld, holdFrames };
}

// ====================================================================================================================
// Round 07 (2026-11-27, with sword-fight round 03): A CUT IS NOT A POINT, and the body actions of a fight.
// The user, on a melee whose every cut was the picture of a thrust: "In a sword fight it is much more common to swing a
// sword and hit a shield or enemy's sword blocking the swing, rather than using thrust. The body movement of the sword
// fighters also lacks variety." Two references read at 30 fps (outputs/skill-tests/sword-fight/round-03/critic/
// REFERENCE-STUDY.md: HR = herobrine-revenge 1:55-2:20, HS = herobrine-vs-steve 1:00-1:15). What is here belongs to any
// body, not to swords: swing (anything swung: a sword, an axe, a club, a fist), dodge, kick, collapse, wounded, the two
// tempos (TEMPO, chain) and an answer that waits for the blow (act()'s `answer`). Everything is opt-in: no pose, timing
// or default that an older film uses is changed.
//
// The rule, side by side (BODY_ACTING.md "Arms" and "The blade in the hand"):
//   A POINT (a thrust, a levelled blade, a salute, a sword at the sky): the arm straight, the blade in the forearm's line
//     on the frame the fist stops, the point on the aim, held. reach({ blade: 'arm' }), pointArm, thrustArm. (2026-11-26)
//   A CUT (anything that swings): the MIDDLE third of the blade meets (0.3-0.7 from the guard), the point 0.3-0.6 of a
//     blade's length beyond what it meets; it arrives EDGE-FIRST after sweeping 45-150 degrees in the two frames before;
//     on a body it goes on through 90-180 degrees and is never held in him; on a blade, a haft or a board it stops, slides
//     or is carried past. The straight arm with the blade in its line belongs to the FINISH (2-4 frames later, pointing
//     away from the man) and to a long cut that is stopped; a cut made close meets on an elbow bent 45-70 with the blade
//     30-60 off the forearm (reach({ blade: 'across' })). swing() writes both.
const O7 = { x: 0, z: 0, yaw: 0, y: 0 };
const show7 = (fig, pose) => { const r = resolve(fig, O7, { ...pose, ...O7, twoHand: 0 }); fig.poseFn(fig, { ...r, ...r.q, keepIn: true }); fig.updateMatrixWorld(true); return r; };
const weaponSide = fig => (fig?.props?.weapon?.parent === fig?.handL ? 'L' : 'R');
const unit = a => { const n = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / n, a[1] / n, a[2] / n]; };
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const RAD = Math.PI / 180;
/** How long what a figure holds is, from the fist to its end, m in the world (fig.props.weapon, fig.props.tip; 1 without one). */
export function heldLength(fig) { const w = fig?.props?.weapon, tip = fig?.props?.tip; if (!w || !tip) return 1 * (fig?.baseScale ?? 1); fig.updateMatrixWorld(true); return tip.getWorldPosition(new T.Vector3()).distanceTo(w.getWorldPosition(new T.Vector3())); }

/**
 * The planes a thing is swung in (a right-hander's; a left-hander's are mirrored), each from the references' frames:
 *   d      the way the swung thing travels where it meets, [right, up, forward]
 *   hx     how far to the side of straight ahead the arm is at the contact
 *   tall   the height the MIDDLE of the swung thing meets at, a share of the swinger's height
 *   fist   degrees before the contact (in the plane) where the folded fist waits in the wind-up
 *   lean   the trunk's bow in the wind-up, with the arm out, at the contact, on the far side (rad)
 *   frames wind / strike / through at 30 fps (overhead 3/3, HR 1:57.200-.400; diagonal 2-8/2-4, HR 2:09.200-.433; level
 *          1-5/1-3, HR 1:59.833-.900; rising 0-3/3, HR 2:00.600; a backhand has no wind-up of its own: it is the forehand's
 *          end, HR 2:08.133)
 */
export const SWING_PLANES = {
  overhead: { d: [0, -1, 0], hx: -.03, tall: .98, fist: -105, lean: [-.2, .04, .28, .4], frames: { wind: 3, strike: 3, through: 3 } },
  diagonalR: { d: [-.62, -.78, 0], hx: 0, tall: .8, fist: -105, lean: [-.1, .02, .14, .3], frames: { wind: 4, strike: 3, through: 3 } },   // from the sword shoulder down to the other hip
  diagonalL: { d: [.62, -.78, 0], hx: .14, tall: .8, fist: -65, lean: [-.08, .02, .12, .26], frames: { wind: 4, strike: 3, through: 3 } }, // from the other shoulder down to the sword-side hip
  level: { d: [-1, 0, 0], hx: -.04, tall: .68, fist: -105, lean: [-.04, .02, .08, .12], frames: { wind: 3, strike: 3, through: 4 } },
  backhand: { d: [1, 0, 0], hx: .14, tall: .68, fist: -60, lean: [0, .04, .08, .1], frames: { wind: 1, strike: 3, through: 4 } },          // the same arc back the other way
  low: { d: [-1, -.08, 0], hx: -.03, tall: .2, fist: -100, lean: [.22, .34, .46, .5], frames: { wind: 3, strike: 3, through: 3 }, deep: true }, // a sweep at the legs
  rising: { d: [-.82, .57, 0], hx: 0, tall: .62, fist: -108, lean: [.3, .14, -.04, -.14], frames: { wind: 2, strike: 3, through: 4 }, rise: true },
};
/**
 * A swing, whole-body: swing(fig, { plane, close, tall, turn, step, at, side, base, free, level, lead, lag, across }) ->
 * { kind: 'cut', plane, hand, close, wind, mid, hit, through, frames, turn, step, along, meet, flat, beat(at, o) }.
 * It is round 06's recipe made a call, and the references' seven blows (REFERENCE-STUDY 1.4):
 *   - THE TRUNK MAKES IT: `turn` radians (1.4: 80 degrees; the references 60-120) of the trunk from the wind-up to the
 *     far side, never an arm swung from a still chest;
 *   - THE STEP LANDS WITH THE BLOW: the sword-side foot is `step` (0.4; the references 0.3-0.5) of the body's height
 *     ahead of where it stood on the strike frame, in the air on the frame before (`mid`), the other foot set back
 *     during the wind-up; level: 'deep' is the deep lunge (POSES.deepLunge's width and height);
 *   - THE FREE ARM GOES THE OTHER WAY (free: false keeps the base's own free arm: a board on it);
 *   - THE CONTACT IS ON THE MIDDLE of what is swung (at: 0.5 of its length from the fist), at `tall` of the body's
 *     height; `meet` is that point, [right, up, forward] in metres from the mark: stand the pair by it, not by the point;
 *   - IT ARRIVES EDGE-FIRST: by `mid` (one frame before the contact) the arm is already out, `lead` (45) degrees short
 *     of the contact in the swing's plane with the blade `lag` (25) degrees behind it; arm and blade then sweep onto the
 *     contact as one line about the shoulder (the fist travels under a metre in that frame: Theater Mode has no motion blur). (A fist driven out along the blade's own line while it turns arrives
 *     point-first: that was every cut of the first two sword tests.)
 *   close: false  a LONG cut: at the contact the arm is straight and the blade in its line (the references' c04, c06,
 *                 c08, c11): what it meets is half a blade from the fist, and the point is beyond it;
 *   close: true   a CLOSE cut (c02, c12; planes 'diagonalR' and 'level'): the elbow bent about 55 degrees, the fist to
 *                 the sword side, and the blade laid ACROSS, `across` (25) degrees short of square to the line. It
 *                 is DRIVEN in: from the wind-up (the blade up over the sword shoulder) it comes over the top to lie
 *                 as it will land by `mid`, the fist a forearm short, and the last frame is the fist's and the
 *                 body's drive straight in: its middle arrives flat-on, edge first, on a board's face, across a
 *                 chest or on a blade held level, and no part of it has been past what it meets. meetX (m): its
 *                 middle that far to his sword side of the line (< 0: his other side: a cut made in PASSING a
 *                 man, who is beside the line the swinger travels on: HS 1:09.400);
 *   through       the far side, 100 degrees on in the same plane (less where the point would reach the ground): the arm
 *                 straight, the blade in its line, pointing AWAY from the man. On a body the swing goes there; on a
 *                 blade, a haft or a board it is stopped (leave `through` out of the beat).
 * beat(at, o): the swing as a beat for act() ({ at, wind, mid, hit, through, swing: true, ... }); a sword kit's blowKeys
 * takes the object as it is. Poses are solved once per call: keep the result.
 */
export function swing(fig, { plane = 'diagonalR', side = null, close = false, tall = null, turn = 1.4, step = .4, at = .5, base = null, free = true, level = null, wide = null, lead = 45, lag = 25, across = 25, through = 100, flat = null, meetX = 0 } = {}) {
  if (!fig?.poseFn) throw new Error('swing needs a rigged figure (ironFigure.js makeFigure)');
  const sp = SWING_PLANES[plane]; if (!sp) throw new Error(`swing: no plane "${plane}" (${Object.keys(SWING_PLANES).join(', ')})`);
  if (close && plane !== 'diagonalR' && plane !== 'level') throw new Error(`swing: a close cut is written for 'diagonalR' and 'level' (asked: "${plane}")`);
  const hand = side ?? weaponSide(fig), P = POSES, B0 = base ? (hand === 'L' ? mirrorPose(base) : base) : P.ready, { H: H0, s } = dims(fig), H = H0 * s, len = heldLength(fig), La = armLength(fig);
  const sgn = sp.d[0] > .2 ? -1 : 1, deep = level === 'deep' || (level === null && !!sp.deep), TW = (close ? [-.55, .1, .15, .45] : [-.55, -.2, .15, .45]).map(k => k * turn * sgn); // (a close cut: the trunk has turned by `mid`; a turning trunk carries a blade laid across along its own length)
  const fR0 = B0.footR ?? [.16, -.14, 0], span = wide ?? (deep ? .66 : .49), fwd = fR0[1] + step, back = [-.15, fwd - span, 0];
  const drop = sp.rise ? [.36, .26, .12, .04] : deep ? [.2, .3, .42, .44] : [.1, .14, .22, .25], hf = [fwd - span + .14, fwd - span / 2 + .005, fwd - span / 2 + .045, fwd - span / 2 + .065]; // (the hips are over the stride by `mid`: in the last frame the body goes 10 cm and the arm does the rest)
  const freeArm = free ? null : Object.fromEntries(Object.entries(B0).filter(([k]) => /^(armL|elbowL|wristL|shrugL|liftL)$/.test(k)));
  const body = i => ({ ...(freeArm ?? {}), footL: back, footR: i === 0 ? [fR0[0], fR0[1], 0] : i === 1 ? [.12, fR0[1] + step * .66, .04] : [.1, fwd, 0], hips: [0, hf[i], drop[i]],
    lean: sp.lean[i], twist: TW[i], tilt: .04 * sgn, headYaw: clamp(-TW[i] * .75, -.7, .7), headPitch: (deep ? .22 : .05) + (i === 0 ? .04 : 0) });
  const FREE = [{ toward: [-.35, -.25, .9], extend: .75 }, { toward: [-.6, -.35, .45], extend: .85 }, { toward: [-.75, -.3, -.55], extend: .92 }, { toward: [-.6, -.2, -.75], extend: .95 }];
  const bodyOf = i => { const b = body(i); return free ? { ...b, ...reach(fig, b, { side: 'L', blade: null, ...FREE[i] }) } : b; };
  // the contact: where the shoulder is in the hit's body, and the line from it through the place the middle of the blade meets
  const hitBody = bodyOf(2); show7(fig, hitBody);
  const S = fig.armR.getWorldPosition(new T.Vector3()), Rm = La + at * len, want = tall ?? sp.tall;
  const hy = clamp((want * H - S.y) / Rm, -.85, .85), hx = clamp(sp.hx, -.5, .5), h = [hx, hy, Math.sqrt(Math.max(.05, 1 - hx * hx - hy * hy))];
  let d = sp.d.map((x, i) => x - dot3(sp.d, h) * h[i]); d = unit(d);
  const dirAt = deg => unit(h.map((x, i) => x * Math.cos(deg * RAD) + d[i] * Math.sin(deg * RAD)));
  let n = flat ?? cross3(h, d); if (!flat && (Math.abs(n[0]) > .3 ? n[0] < 0 : n[1] < 0)) n = n.map(x => -x);
  const tipUp = () => { const hd = fig.handR.getWorldPosition(new T.Vector3()), bd = new T.Vector3(0, 1, 0).applyQuaternion(fig.handR.getWorldQuaternion(new T.Quaternion())); return hd.y + bd.y * len; };
  const armed = (b, o, bladeDeg) => { // the arm reached, then the blade: along the forearm (null) or at `bladeDeg` in the plane
    const p = { ...b, ...reach(fig, b, { side: 'R', blade: null, ...o }) }; show7(fig, p);
    const f = fig.handR.getWorldPosition(new T.Vector3()).sub(fig.foreR.getWorldPosition(new T.Vector3())).normalize(), dir = bladeDeg === null ? [f.x, f.y, -f.z] : Array.isArray(bladeDeg) ? unit(bladeDeg) : dirAt(bladeDeg);
    return holdBlade(fig, p, { side: 'R', blade: dir, flat: n });
  };
  const clear = (make, deg, stepDeg) => { let p = make(deg); for (let k = 0; k < 9; k++) { show7(fig, p); if (tipUp() > .12 * s) break; deg += stepDeg; p = make(deg); } return p; }; // nothing points into the ground
  const long = sp.rise || sp.deep ? .8 : .6;
  const wind = clear(a => armed(bodyOf(0), { toward: dirAt(a), extend: long }, close ? [.12, .93, -.34] : a - 45), sp.fist, 8);
  let mid = clear(a => armed(bodyOf(1), { toward: dirAt(a), extend: .96 }, a - lag), -lead, 6);
  let hit;
  if (!close) hit = armed(hitBody, { toward: h, extend: 1 }, null);
  else { // the blade laid across: the fist to the sword side on an arm bent about 55 degrees, the middle of the blade where the long cut's would be in height
    const b = dirAt(90 - across), F = [S.x, S.y, -S.z], Lb = .88 * La, fy = clamp((want * H - b[1] * at * len - F[1]) / Lb, -.85, .85), fx = clamp((meetX - F[0] - b[0] * at * len) / Lb, -.6, .75), f = [fx, fy, Math.sqrt(Math.max(.04, 1 - fx * fx - fy * fy))];
    const out = [1, .25, -.1], p = { ...hitBody, ...reach(fig, hitBody, { side: 'R', toward: f, extend: .88, blade: null, elbow: out }) }; hit = holdBlade(fig, p, { side: 'R', blade: b, flat: n });
    // ... and one frame before: the blade ALREADY lying as it will land, the fist a forearm short of there: the last frame is the drive of the fist and the body, straight in
    show7(fig, hit); const Fh = fig.handR.getWorldPosition(new T.Vector3()), b1 = { ...bodyOf(1), ...reach(fig, bodyOf(1), { side: 'R', at: [Fh.x / H, Fh.y / H, (-Fh.z - .36 * s) / H], blade: null, elbow: out }) }; mid = holdBlade(fig, b1, { side: 'R', blade: b, flat: n });
  }
  // the far side: the arm on round 0.6 of the way, the blade laid on past it to `through` + 30 degrees, levelled where its point would reach the ground
  const thr = (() => { const b3 = bodyOf(3), ta = dirAt(through * .6); if (Math.hypot(ta[0], ta[2]) < .5) ta[0] -= .35 * sgn; const p = { ...b3, ...reach(fig, b3, { side: 'R', toward: unit(ta), extend: sp.rise ? .97 : .9, blade: null }) }; show7(fig, p);
    const fy = fig.handR.getWorldPosition(new T.Vector3()).y; let bd = dirAt(through + 30); const ymin = (.16 * s - fy) / len;
    if (close) { const c = dirAt(100 - across + through); bd = unit([c[0] - .2 * sgn, c[1], c[2]]); } // (a close cut lay across: its far side is `through` degrees on from there, carried out past his own hip, not back through his body)
    if (bd[1] < ymin) { let hx2 = bd[0], hz2 = bd[2]; if (Math.hypot(hx2, hz2) < .45) { hx2 -= .5 * sgn; hz2 -= .2; } const k = Math.sqrt(Math.max(.02, 1 - ymin * ymin)) / (Math.hypot(hx2, hz2) || 1); bd = [hx2 * k, ymin, hz2 * k]; }
    return holdBlade(fig, p, { side: 'R', blade: bd, flat: n }); })();
  show7(fig, hit); const hd = fig.handR.getWorldPosition(new T.Vector3()), bd = new T.Vector3(0, 1, 0).applyQuaternion(fig.handR.getWorldQuaternion(new T.Quaternion()));
  let meet = [hd.x + bd.x * at * len, hd.y + bd.y * at * len, -(hd.z + bd.z * at * len)], poses = { wind, mid, hit, through: thr }, fl = n;
  if (hand === 'L') { poses = Object.fromEntries(Object.entries(poses).map(([k, p]) => [k, mirrorPose(p)])); meet = [-meet[0], meet[1], meet[2]]; fl = [-n[0], n[1], n[2]]; }
  const frames = { wind: sp.frames.wind, top: 0, strike: sp.frames.strike, through: sp.frames.through, hold: 0, settle: 0 };
  const out = { kind: 'cut', plane, hand, close, ...poses, frames, midAt: 1, turn: Math.abs(TW[3] - TW[0]), step, along: at, meet, flat: fl, tall: want };
  /** The swing as a beat for act(): the trunk and the arm from `wind` through `mid` onto `hit`, then on to `through` (stopped: true leaves it on what stopped it). */
  out.beat = (t, { stopped = false, ...o } = {}) => ({ at: t, wind: out.wind, mid: out.mid, midAt: 1, hit: out.hit, ...(stopped ? {} : { through: out.through, follow: frames.through }), swing: true, swingSide: hand, anticipation: frames.wind, top: 0, strike: frames.strike, over: 0, sink: 0, ...o });
  return out;
}
/**
 * Blows in a run, one flowing into the next with no guard between (the references: HR 2:02.533-2:03.100, four blows in
 * 0.7 s; HS 1:03.4-1:04.0): chain(beats, { at, every = 7, fps }) -> the beats with their times, `every` frames from
 * contact to contact (7: a wind-up of 3 out of the last blow's far side, a strike of 3, the contact; the references
 * run 4-16), each at the exchange tempo and held only until the next one's wind-up takes it. Each beat's follow-through
 * is the next one's wind-up: give neighbouring beats different planes (swing().beat) and the weapon never stops.
 * The last beat is held (6 frames) and settles (6) unless it says otherwise.
 */
export function chain(beats, { at = 0, every = 7, fps = FPS, tempo = 'exchange' } = {}) {
  return beats.map((b, i) => { const last = i === beats.length - 1; return { ...b, tempo, anticipation: TEMPO[tempo].anticipation, top: TEMPO[tempo].top, strike: TEMPO[tempo].strike, ...(last ? { hold: b.hold ?? 6, settle: b.settle ?? 6 } : { chain: true, follow: 1, hold: Infinity, settle: 0 }), at: at + i * every / fps }; });
}

/**
 * Getting out of the way, as a body action: dodge(fig, { kind, base, then, strike, dir, turns }) -> { kind, keys, mark,
 * start, set, pose }. The references' nine dodges (REFERENCE-STUDY 1.3, 2.3): every one starts ON OR BEFORE the first
 * frame of the strike it avoids, takes the body 0.2-0.5 of its height off the blade's path, and ends in a guard or a
 * wind-up 3-6 frames later.
 *   keys   [{ f, pose, ease, name }]: key poses at frames counted from the THREAT'S CONTACT frame (f = 0; the threat's
 *          strike starts at f = -strike, 3). For a phrase of key poses (cineSwordFight.phrase) or for act() (blendPose)
 *   mark   [{ f, back, side, turn }]: how the mark moves with it, metres (back: away from the threat; side: to the
 *          dodger's right) and radians (turn: added to his yaw)
 *   start, set   the frame the body first moves, and the frame it is clear by
 *   kind   'step'  a pace back, 0.4 of the height in 3 frames, the weapon low (HR 1:57.800): out of reach of a cut
 *          'lean'  the shoulders back 30 degrees over hips that stay, in 2 frames (HR 2:08.033): under a level swing at the chest or head
 *          'turn'  a half turn off the line with a step to the side, in 6 frames, on round to face him again (turns: 1) in 12 (HR 2:09.333, 2:18.500)
 *          'duck'  the head to 0.6 of standing in 2 frames, the weapon drawn back level across the body: the same pose is a wind-up (HS 1:09.100)
 *   base   the guard he stands in, then: the pose he ends in (default: the base; false: no end key), dir: 1 | -1 the side a turn goes to
 * (A drop and roll, a jump over a sweep and a hop back are not written yet.)
 */
export const DODGES = ['step', 'lean', 'turn', 'duck'];
export function dodge(fig, { kind = 'step', base = null, then = null, strike = 3, dir = 1, turns = 1, side = null } = {}) {
  if (!DODGES.includes(kind)) throw new Error(`dodge: no kind "${kind}" (${DODGES.join(', ')})`);
  const hand = side ?? weaponSide(fig), M = p => (hand === 'L' ? mirrorPose(p) : p), B0 = base ? M(base) : POSES.ready, H = dims(fig).H * dims(fig).s, feet = { footL: B0.footL ?? [-.16, .13, 0], footR: B0.footR ?? [.16, -.14, 0] };
  const R = (b, r, l) => { let p = { ...b, ...reach(fig, b, { side: 'R', ...r }) }; if (l) p = { ...p, ...reach(fig, p, { side: 'L', blade: null, ...l }) }; return p; };
  let pose, keys, mark, start, set;
  if (kind === 'step') {
    pose = R(addPose({ ...B0, ...feet }, { lean: -.06, hips: [0, -.04, .04], headPitch: .06 }), { toward: [.35, -1, .25], extend: .93, blade: [.15, -.3, .94] });
    start = -(strike + 2); set = -(strike - 1);
    keys = [{ f: start, pose: B0, name: 'start' }, { f: set, pose, ease: 'out', name: 'dodged' }, { f: 1, pose: addPose(pose, { lean: .04, hips: [0, .01, .02] }), ease: 'smooth', name: 'clear' }];
    mark = [{ f: start, back: 0, side: 0, turn: 0 }, { f: set, back: .4 * H, side: 0, turn: 0 }];
  } else if (kind === 'lean') {
    pose = R({ ...feet, hips: [0, .02, .16], lean: -.52, spine: -.14, twist: (B0.twist ?? 0) * .4, headPitch: -.3, headYaw: (B0.headYaw ?? 0) * .5 }, { toward: [.8, .05, -.3], extend: .85, blade: [.55, .6, -.55] }, { toward: [-.75, .1, .15], extend: .85 });
    start = -strike; set = -(strike - 2);
    keys = [{ f: start, pose: B0, name: 'start' }, { f: set, pose, ease: 'out', name: 'dodged' }, { f: 1, pose: addPose(pose, { lean: -.04, spine: -.03 }), ease: 'smooth', name: 'clear' }];
    mark = [{ f: start, back: 0, side: 0, turn: 0 }, { f: set, back: .06 * H, side: 0, turn: 0 }];
  } else if (kind === 'turn') {
    pose = R(addPose({ ...B0, ...feet }, { lean: .12, twist: .3 * dir, hips: [0, 0, .12], headYaw: -.5 * dir, headPitch: .1 }), { toward: [.35, -.5, .6], extend: .6, blade: [.3, .2, .9] }, { toward: [-.35, -.5, .5], extend: .55 });
    start = -strike; set = 0; const n = turns >= 1 ? 12 : 6;
    keys = [{ f: start, pose: B0, name: 'start' }, { f: -1, pose, ease: 'out', name: 'dodged' }, { f: start + n - 2, pose: addPose(pose, { twist: -.2 * dir, lean: -.04 }), ease: 'smooth', name: 'clear' }];
    mark = [{ f: start, back: 0, side: 0, turn: 0 }, { f: 0, back: .1 * H, side: .28 * H * dir, turn: -dir * Math.PI * .55 }, { f: start + n, back: .12 * H, side: .34 * H * dir, turn: -dir * Math.PI * (turns >= 1 ? 2 : 1), ease: 'out' }];
  } else { // duck
    pose = R({ footL: [feet.footL[0] - .03, feet.footL[1] + .03, 0], footR: [feet.footR[0] + .03, feet.footR[1] - .04, 0], hips: [0, .02, .6], lean: .6, spine: .28, twist: -.5, headPitch: .5, headYaw: .4 }, { toward: [.8, -.3, -.35], extend: .78, blade: [.62, .05, -.78] }, { toward: [-.4, -.5, .7], extend: .7 });
    start = -strike; set = -(strike - 2);
    keys = [{ f: start, pose: B0, name: 'start' }, { f: set, pose, ease: 'out', name: 'dodged' }, { f: 1, pose: addPose(pose, { hips: [0, 0, .02], twist: -.06 }), ease: 'smooth', name: 'clear' }];
    mark = [{ f: start, back: 0, side: 0, turn: 0 }, { f: set, back: 0, side: 0, turn: 0 }];
  }
  if (then !== false) keys.push({ f: keys.at(-1).f + (kind === 'duck' ? 5 : 4), pose: then ?? base ?? M(POSES.ready), ease: 'smooth', name: 'end', given: true });
  keys[0] = { ...keys[0], pose: base ?? M(POSES.ready), given: true };
  if (hand === 'L') { for (const k of keys) if (!k.given) k.pose = mirrorPose(k.pose); pose = mirrorPose(pose); for (const m of mark) { m.side = -m.side; m.turn = -m.turn; } }
  for (const k of keys) delete k.given;
  return { kind, hand, keys, mark, start, set, pose };
}

/**
 * A front kick: kick(fig, { side, tall, air, base }) -> { keys, pose: { chamber, out }, sole: { ahead, up }, leg }.
 * HR 2:19.100-.300: the knee to the chest for 3 frames, the leg straight in 1, the sole ON the target for 2, back in 3.
 *   keys   [{ f, pose, ease, name }] from the CONTACT frame (f = 0): chamber at f = -1 (begun at -4), 'out' at 0 and
 *          held to +2, recoiled by +5. Poses are bare leg angles (the standing foot under the body): hand them to
 *          resolve() with the mark; with air: true each carries `y` (m above the ground: a flying kick: he is off the
 *          ground from f = -4 to +2, HR 2:19.100: "into the air above her")
 *   sole   where the kicking sole is on the contact frame: ahead of the mark and above the ground (m): stand him that
 *          far from what he kicks
 *   tall   the height the sole lands at, a share of the kicker's height (0.5: a belly; a chest, 0.62, is a flying kick)
 * What a kick does to the one kicked is the fight's rule (SWORD_FIGHT.md): thrown 1-2 body heights, in the air 6 frames
 * after the contact. (A tackle and a low charge are not written yet.)
 */
export function kick(fig, { side = 'R', tall = .5, air = false, base = null } = {}) {
  const { H: H0, s, L, hipY } = dims(fig), H = H0 * s, B0 = base ?? POSES.ready, o = side === 'R' ? 'L' : 'R', sg = side === 'R' ? 1 : -1;
  const up = air ? Math.max(0, tall * H - (hipY * s + .12 * L * s)) : 0, rise = clamp((tall * H - up - hipY * s) / (L * s), -.3, .75), legUp = Math.PI / 2 + Math.asin(rise);
  const trunk = { lean: -.34, spine: -.08, twist: -.25 * sg, headPitch: .22, headYaw: .18 * sg, ['arm' + side]: [-.5, .45 * sg], ['elbow' + side]: .6, ['arm' + o]: [.7, -.5 * sg], ['elbow' + o]: .9 };
  const chamber = { ...trunk, lean: -.14, ['leg' + o]: -.06, ['knee' + o]: .2, ['leg' + side]: 1.95, ['knee' + side]: 2.1, crouch: .03 * s, y: up * .8, airborne: air };
  const out = { ...trunk, ['leg' + o]: -.1, ['knee' + o]: .12, ['leg' + side]: legUp, ['knee' + side]: .06, crouch: .02 * s, y: up, airborne: air };
  const keys = [{ f: -4, pose: B0, name: 'start' }, { f: -1, pose: chamber, ease: 'out', name: 'chamber' }, { f: 0, pose: out, ease: 'even', name: 'out' }, { f: 2, pose: addPose(out, { lean: -.03, ['leg' + side]: .02 }), ease: 'even', name: 'on him' }, { f: 5, pose: { ...chamber, y: 0, airborne: false, ['leg' + side]: 1.2, ['knee' + side]: 1.5 }, ease: 'out', name: 'recoil' }, { f: 9, pose: { ...B0 }, ease: 'smooth', name: 'end' }];
  if (fig?.poseFn) { const r = resolve(fig, O7, { ...out, ...O7 }); fig.poseFn(fig, { ...r, ...r.q, y: up, keepIn: true }); fig.updateMatrixWorld(true); }
  const sole = fig?.poseFn ? soleOf(fig, side) : new T.Vector3(0, tall * H, -L * s);
  return { side, keys, pose: { chamber, out }, sole: { ahead: -sole.z, up: sole.y, side: sole.x }, leg: legUp, air };
}

// ---- going down where one stands
/** Onto both knees (k 0..1) and from the knees forward onto the face (f 0..1), as bare rig keys with `crouch`, `fly` and `yLift` (the soles stay on the ground until the knees are on it). */
function sinkForward(fig, k0, f0) {
  const k = clamp(k0) ** 2 * .35 + smooth(k0) * .65, f = smooth(f0), { L, s } = dims(fig), jt = fig?.legJoint ?? .5, up = L * jt, lo = L * (1 - jt), depth = fig?.spec?.torso?.size?.[2] ?? .3, thick = (fig?.spec?.leg?.size?.[2] ?? .24) / 2;
  const legL = .05 * k + .12 * k * (1 - f), legR = .05 * k - .1 * k * (1 - f), kneeL = (Math.PI / 2 + .17) * k * (1 - f), kneeR = (Math.PI / 2 - .05) * k * (1 - f);
  const low = (leg, knee) => { const ky = -up * Math.cos(leg), fold = knee - leg; return Math.min(ky - lo * Math.cos(fold), ky - thick * clamp(fold / (Math.PI / 2))); };
  return { legL, legR, kneeL, kneeR, crouch: Math.max(0, L + Math.min(low(legL, kneeL), low(legR, kneeR))) * s * (1 - .15 * f), fly: f * Math.PI / 2, yLift: depth / 2 * s * f };
}
/**
 * GOING DOWN WHERE ONE STANDS: collapse(fig, { at, kind, from, mark, dir, ground, drop, stay, rise, fps }) -> t => a pose
 * with its own place (resolve(fig, {}, pose), as landing() and knockdown() give). What a blade in the body does to a
 * regular soldier in both references (4 of 4: REFERENCE-STUDY 1.2): he is down in 3-14 frames, within one body's
 * height of where he stood, and NO FRAME OF IT IS IN THE AIR. (Thrown through the air is for a kick, a tackle, a power,
 * or a heavy blow on a shield: cineSwordFight.knockdown.)
 *   at     the frame the blow lands; nothing moves before it
 *   from   the pose he is struck in (a pose or t => pose: his stance on that frame), mark: { x, z, yaw } where he stands
 *   dir    [dx, dz] the way the blow went, in the world (default: straight back from the way he faces)
 *   kind   'fold'   folded forward at once (the head from full height to the waist's in 2-3 frames), what he holds
 *                   dropped, over onto his face turning aside, flat 14 frames after the blow (HR 2:00.000-.567)
 *          'knees'  onto both knees in 4 frames, the head bowed (HR 2:02.400-.533); 8 frames later forward onto his
 *                   face (stay: true keeps him kneeling)
 *          'side'   ('topple') tipped over sideways in 3 frames, sliding at most one body's height on the floor
 *                   (HR 1:58.967-1:59.067)
 *          'back'   a stumbled step back on one leg, then over backwards: flat 13 frames after (HR 2:14.400-.833)
 *          'guard'  knocked onto his back where he stood by a heavy blow on his raised guard, in 7 frames, what he holds
 *                   still up (HR 2:03.967-2:04.200); rise: { after, knees, feet, into } gets him up again
 *   drop   true (the default for 'fold'): what he holds leaves his hand: fn.release is the time; the film shows the
 *          thing falling from there (dropPath) and hides the one in the fist
 * fn.flat (the time he is flat), fn.spot ([x, z] where his feet end), fn.release, fn.kind, fn.events ([{ t, kind:
 * 'land', at, dir, strength }] for dust and sound), fn.moved (m his mark travels: under one body's height).
 */
export const COLLAPSES = { fold: 14, knees: 4, side: 3, topple: 3, back: 13, guard: 7 };
export function collapse(fig, { at, kind = 'fold', from = POSES.ready, mark = { x: 0, z: 0, yaw: 0 }, dir = null, ground = 0, drop = null, stay = false, rise = null, lean = 1, fps = FPS } = {}) {
  if (!(kind in COLLAPSES)) throw new Error(`collapse: no kind "${kind}" (${Object.keys(COLLAPSES).join(', ')})`);
  const { H: H0, s } = dims(fig), H = H0 * s, G = typeof ground === 'function' ? ground : () => ground, wideB = (fig?.spec?.torso?.size?.[0] ?? .5) * s, depth = (fig?.spec?.torso?.size?.[2] ?? .3) * s;
  const yaw = mark.yaw ?? 0, fwd = dirOf(yaw), d0 = dir ?? [-fwd[0], -fwd[1]], dn = Math.hypot(d0[0], d0[1]) || 1, dx = d0[0] / dn, dz = d0[1] / dn;
  const p0 = typeof from === 'function' ? from(at) : from, r0 = fig?.poseFn ? resolve(fig, { ...mark, y: 0 }, p0) : { x: mark.x, z: mark.z, q: p0 };
  const { ankles, ...F0 } = r0.q, X0 = r0.x ?? mark.x, Z0 = r0.z ?? mark.z, fr = n => at + n / fps; delete F0.y;
  // which side he tips to: the side the blow drives him (the part of `dir` across his facing)
  const right = [Math.cos(yaw), -Math.sin(yaw)], sideSign = (dx * right[0] + dz * right[1]) >= 0 ? 1 : -1;
  const mix = (a, b, k) => blendPose(a, b, clamp(k), fig), N = COLLAPSES[kind], sideways = kind === 'side' || kind === 'topple';
  const slide = sideways ? .8 * H : kind === 'back' ? .42 * H : kind === 'fold' ? .18 * H : kind === 'guard' ? .1 * H : 0;
  const slideN = sideways ? 9 : kind === 'back' ? 7 : N, tFlat = fr(kind === 'knees' ? (stay ? Infinity : 4 + 8 + 8) : N);
  const place = t => { const u = clamp((t - at) * fps / slideN), g = slide * (1 - (1 - u) ** 2), x = X0 + dx * g, z = Z0 + dz * g; return { x, z, y: G(x, z) }; };
  const FOLD = { lean: .95 * lean, spine: .45, headPitch: -.45, twist: .25 * sideSign, armL: [.85, -.12], elbowL: .2, armR: [.8, .14], elbowR: .25 };
  const SLACK = { armL: [.3, -.25], elbowL: .3, armR: [.25, .3], elbowR: .35, headPitch: -.5, lean: .3, spine: .25 };
  const BACK = { lie: 'back', legL: .08, legR: -.05, kneeL: .12, kneeR: .3, armL: [-.25, -.9], elbowL: .35, armR: [-.2, .8], elbowR: .5, headPitch: .12 };
  const live = (p, t, t0) => { const u = Math.max(0, t - t0), w = Math.sin(u * 2 * Math.PI * .9) * smooth(u * 2), q = Math.sin(u * 2 * Math.PI * .37 + 1) * smooth(u); return addPose(p, { spine: .04 * w, headYaw: .2 * q, armL: [.06 * q, .04 * w], kneeR: .12 * (.5 + .5 * q) }); }; // he lies, and breathes
  const fn = t => {
    const pl = place(t), base = { x: pl.x, z: pl.z, y: pl.y, yaw };
    if (t <= at + 1e-9) return { ...base, x: X0, z: Z0, ...F0 };
    const f = (t - at) * fps;
    if (kind === 'fold') { // folded at once; the knees go; over onto his face, turning aside
      const fold = mix(F0, { ...F0, ...FOLD }, 1 - (1 - clamp(f / 3)) ** 2), k = clamp((f - 2) / 6), fall = clamp((f - 6) / (N - 6)), g = sinkForward(fig, k, fall), e = smooth(k);
      for (const key of ['armL', 'elbowL', 'armR', 'elbowR']) if (F0[key] !== undefined) fold[key] = mix({ [key]: F0[key] }, { [key]: FOLD[key] }, smooth((f - 3) / 5))[key]; // (what he holds is still in his hand for 4 frames: his arms give after his trunk has)
      const p = { ...fold, legL: lerp(fold.legL ?? 0, g.legL, e), legR: lerp(fold.legR ?? 0, g.legR, e), kneeL: lerp(fold.kneeL ?? 0, g.kneeL, e), kneeR: lerp(fold.kneeR ?? 0, g.kneeR, e), crouch: lerp(fold.crouch ?? 0, g.crouch, e),
        lean: lerp(fold.lean, .2, smooth(fall)), spine: lerp(fold.spine, .1, smooth(fall)), headPitch: lerp(fold.headPitch, .15, smooth(fall)), fly: g.fly };
      if (fall >= 1) return live({ ...base, ...p, fly: 0, lie: 'front', crouch: 0, yaw: yaw + .5 * sideSign, down: true }, t, tFlat);
      return { ...base, ...p, y: pl.y + g.yLift, yaw: yaw + .5 * sideSign * smooth(fall) };
    }
    if (kind === 'knees') {
      const k = clamp(f / 4), fall = stay ? 0 : clamp((f - 12) / 8), g = sinkForward(fig, k, fall), sway = stay || f < 12 ? .03 * Math.sin((f - 4) * .5) * clamp((f - 4) / 3) : 0;
      const p = { ...mix(F0, { ...F0, ...SLACK }, 1 - (1 - k) ** 2), legL: lerp(F0.legL ?? 0, g.legL, k), legR: lerp(F0.legR ?? 0, g.legR, k), kneeL: lerp(F0.kneeL ?? 0, g.kneeL, k), kneeR: lerp(F0.kneeR ?? 0, g.kneeR, k), crouch: lerp(F0.crouch ?? 0, g.crouch, smooth(k)), fly: g.fly };
      p.lean = lerp(p.lean, .1, smooth(fall)) + sway; p.spine = lerp(p.spine, .05, smooth(fall));
      if (fall >= 1) return live({ ...base, ...p, fly: 0, lie: 'front', crouch: 0, down: true }, t, tFlat);
      return { ...base, ...p, y: pl.y + g.yLift, kneeling: k >= 1 && fall === 0 };
    }
    if (sideways) { // the legs go from under him: over sideways about his feet, onto his side, and he slides
      const k = clamp(f / 3), e = k * k * (3 - 2 * k) * .4 + k * .6, roll = -sideSign * Math.PI / 2 * e, p = mix(F0, { ...F0, legL: .3, kneeL: .9, legR: .15, kneeR: .6, crouch: .1 * s, lean: .2, spine: .15, headPitch: -.2, armL: [.6, -.9], elbowL: .4, armR: [.5, .9], elbowR: .5 }, e);
      return { ...base, ...(k >= 1 ? live(p, t, tFlat) : p), roll, y: pl.y + Math.abs(Math.sin(roll)) * wideB / 2, down: k >= 1, skid: f < slideN };
    }
    // 'back' (a stumbled step, then over like a tree about the heels) and 'guard' (knocked over where he stood, what he holds still up)
    const tip0 = kind === 'back' ? 6 : 1, k = clamp((f - tip0) / (N - tip0)), e = k * k, a = e * Math.PI / 2, buckle = Math.sin(Math.PI * clamp(f / N));
    const stag = mix(F0, { ...F0, lean: -.3, spine: -.15, headPitch: .3, ...(kind === 'guard' ? {} : { armL: [.9, -.7], elbowL: .3, armR: [1.0, .7], elbowR: .3 }) }, 1 - (1 - clamp(f / 3)) ** 2);
    if (k >= 1) {
      const lying = { ...base, ...BACK, ...(kind === 'guard' ? { armR: [1.3, .35], elbowR: .5, ...(F0.wristR ? { wristR: F0.wristR } : {}), ...(F0.armL ? { armL: [1.2, -.3], elbowL: .9, ...(F0.wristL ? { wristL: F0.wristL } : {}) } : {}) } : {}), down: true };
      if (!rise) return live(lying, t, tFlat);
      const tR = tFlat + (rise.after ?? 10) / fps, tK = tR + (rise.knees ?? 6) / fps, tF = tK + (rise.feet ?? 6) / fps, up = rise.into ?? POSES.ready, upAt = typeof up === 'function' ? up(t) : up;
      if (t < tR) return live(lying, t, tFlat);
      const arms = Object.fromEntries(Object.entries(upAt).filter(([key]) => /^(arm|elbow|wrist)[LR]$/.test(key)).map(([key, val]) => [key, /^arm/.test(key) && Array.isArray(val) ? [val[0] + .7, ...val.slice(1)] : val])); // (... carried 40 degrees higher while he is on his knees) // (he comes up with his arms as the pose he rises into has them: a blade that hangs from a slack arm goes into the ground as he rolls up)
      const g = sinkForward(fig, 1, 0), KN = { ...SLACK, ...arms, legL: g.legL, legR: g.legR, kneeL: g.kneeL, kneeR: g.kneeR, crouch: g.crouch, lean: .35 };
      if (t < tK) { const u = smooth((t - tR) / (tK - tR)); return { ...base, ...KN, fly: -lerp(Math.PI / 2, 0, u), lean: lerp(-.2, .35, u), y: pl.y + depth / 2 * (1 - u), rising: true }; }
      if (t < tF) return { ...base, ...mix(KN, upAt, smooth((t - tK) / (tF - tK))), rising: true };
      return { ...base, ...upAt };
    }
    return { ...base, ...stag, legL: (stag.legL ?? 0) + .1 * buckle, legR: (stag.legR ?? 0) + .28 * buckle, kneeL: (stag.kneeL ?? 0) + .5 * buckle, kneeR: (stag.kneeR ?? 0) + .8 * buckle, fly: -a, y: pl.y + depth / 2 * Math.sin(a) };
  };
  const end = place(at + 1);
  fn.kind = kind; fn.at = at; fn.flat = tFlat; fn.spot = [end.x, end.z]; fn.moved = slide; fn.place = place;
  fn.release = (drop ?? kind === 'fold') ? fr(kind === 'fold' ? 4 : 2) : null;
  fn.rise = rise && (kind === 'back' || kind === 'guard') ? tFlat + ((rise.after ?? 10) + (rise.knees ?? 6) + (rise.feet ?? 6)) / fps : null;
  fn.events = Number.isFinite(tFlat) ? [{ t: tFlat - 1 / fps, kind: 'land', at: [end.x, G(end.x, end.z), end.z], dir: [dx, dz], strength: .7 }] : [];
  return fn;
}
/**
 * What falls out of a hand: dropPath({ from: { pos, quat } (the thing in the world on the frame it is let go), at,
 * ground, dir: [dx, dz], frames = 8, far = .35, fps }) -> t => null (still held) | { pos, quat, lying } (falling, then
 * lying level on the ground `far` m on). Pure of the clock: a film draws a twin of the thing there and hides the held one.
 */
export function dropPath({ from, at, ground = 0, dir = [1, 0], frames = 8, far = .35, fps = FPS } = {}) {
  const p0 = from.pos.clone(), q0 = from.quat.clone(), n = Math.hypot(dir[0], dir[1]) || 1, p1 = new T.Vector3(p0.x + dir[0] / n * far, ground + .04, p0.z + dir[1] / n * far);
  const ax = new T.Vector3(0, 1, 0).applyQuaternion(q0), lv = new T.Vector3(ax.x, 0, ax.z); if (lv.lengthSq() < 1e-4) lv.set(dir[0], 0, dir[1]); lv.normalize();
  const q1 = new T.Quaternion().setFromUnitVectors(ax, lv).multiply(q0);
  return t => { if (t < at) return null; const u = clamp((t - at) * fps / frames), pos = p0.clone().lerp(p1, u); pos.y = lerp(p0.y, p1.y, u * u); return { pos, quat: q0.clone().slerp(q1, smooth(u)), lying: u >= 1 }; };
}
/**
 * A HERO, wounded: wounded(fig, { side, base, into, held = 20 }) -> { keys, pose }. Only a figure the story has set up
 * as especially strong fights on after a blade has reached him (the user, 2026-11-27), and the picture must show the
 * hurt first (HS 1:10.600-1:11.167): he lands or stands hunched over the wound, one knee deep, the arm on the wounded
 * side hanging, the weapon low, for 20 frames at least, and only then comes back to a guard. keys: [{ f, pose, ease }]
 * from the contact frame. The wound's own mark on him (a glowing line, a cloth torn) is the film's to draw.
 */
export function wounded(fig, { side = 'L', base = null, into = null, held = 20 } = {}) {
  const B0 = base ?? POSES.ready, sg = side === 'L' ? -1 : 1, o = side === 'L' ? 'R' : 'L';
  let pose = { footL: [-.17, .1, 0], footR: [.17, -.16, 0], hips: [.02 * sg, 0, .3], lean: .42, spine: .24, twist: .2 * sg, tilt: .1 * sg, headPitch: .25, headYaw: -.15 * sg, ['arm' + side]: [.1, .12 * sg], ['elbow' + side]: .12 };
  if (fig?.poseFn) pose = { ...pose, ...reach(fig, pose, { side: o, toward: [.3 * -sg, -1, .3], extend: .95, blade: [.2 * -sg, -.3, .93] }) };
  const struck = addPose(pose, { lean: -.5, spine: -.3, headPitch: .2, hips: [0, -.03, -.16] });
  return { pose, keys: [{ f: 0, pose: B0, name: 'struck' }, { f: 3, pose: struck, ease: 'out', name: 'arched' }, { f: 9, pose, ease: 'smooth', name: 'hunched' }, { f: 9 + held, pose: addPose(pose, { lean: -.06, hips: [0, 0, -.04], headPitch: .1 }), ease: 'smooth', name: 'held' }, { f: 9 + held + 10, pose: into ?? B0, ease: 'smooth', name: 'guard' }] };
}
