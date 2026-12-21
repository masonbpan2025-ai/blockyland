// Skill test for film/guides/FACIAL_ACTING.md: faces of separate pieces (cineFaceAct.js) that read at film distance
// and change inside a shot in the reference's order and time. The acts and the reference shots they are paired with are in
// facialActingStory.js; the cast is in facialActingCast.js. Everything a face does here comes from one faceScript: the
// beats of acts I, II and IV and the lines of act III (each with its emotion, whom it is said to and how the listener
// reacts). Nothing on a face is posed by hand. Each act is its own director (STAGING), chosen by the shot.
// Round 04 adds acts V-VII in a hall 25 m from the watch-post: a court of eight, first on today's one layout, then each
// with a face of its own (facialActingCast.js buildCourt), then the hardest pairs side by side, each face acting one beat.
import * as T from 'three';
import { BLOCKS as B } from '../../blocks.js';
import { FACIAL_ACTING_STORY as story, SHEET, TIMES, COURT_LINE, COURT_PAIRS } from './facialActingStory.js';
import { createStage, meshWorld, addSkyAndHorizon, applyLook, rand } from '../claudeStage.js';
import { clamp, ease, lerp } from '../claudeActors.js';
import { createDirector, v } from '../claudeDirector.js';
import { watchLayers, DEPTH_STEP } from '../../outfitLayers.js';
// the layers' watch, fast (outfitLayers.js): the matrices were just made, and only pieces near a piece on another bone are compared
const WATCH = { fresh: true, quick: true };
import { compactCast, compactPilot } from '../cineCompact.js';
import { faceScript, auditFaces, eyePoint, faceLook, auditFaceClosed, headPieces } from '../cineFaceAct.js';
import { createLookRig } from '../cineLook.js';
import { createFlickerProbe, orbitViews } from '../cineFlicker.js';
import { buildCast, buildCourt, FACES, COURT_FACES } from './facialActingCast.js';

const PI = Math.PI;
const smooth = (a, b, x) => ease(clamp((x - a) / (b - a)));
const { act1: A1, act2: A2, act3: A3, act4: A4, act5: A5, act6: A6, act7: A7, pair: PAIR, end: END, sheetStep: STEP } = TIMES;

// ------------------------------------------------------------------ set: a watch-post on a snowy rise
const GY = 3;
const stage = await createStage({ seed: 91, chunks: 3, cine: true });
const { scene, put, fill } = stage;
for (let x = -34; x <= 34; x++) for (let z = -34; z <= 34; z++) {
  put(x, 0, z, B.DIRT); put(x, 1, z, B.DIRT);
  put(x, 2, z, Math.hypot(x, z + 2) < 5.5 && rand(x, z, 3) < .7 ? B.COARSE_DIRT ?? B.DIRT : B.SNOW_BLOCK ?? B.GRASS);
  fill(x, 3, z, x, 14, z, B.AIR);
}
// a broken wall of stone bricks behind (z -11), with a gate gap; spruces further back
for (let x = -12; x <= 12; x++) {
  if (Math.abs(x - 2) <= 1) continue; // the gate
  const h = 3 + Math.round(rand(x, 1, 9) * 2) - (Math.abs(x) > 9 ? 1 : 0);
  for (let y = GY; y < GY + h; y++) put(x, y, -11, rand(x, y, 4) < .3 ? B.BASALT ?? B.BLACKSTONE : B.BLACKSTONE ?? B.STONE_BRICKS); // dark and cold: a wall of the skin's own hue swallows the heads
}
for (const x of [0, 4]) for (let y = GY; y < GY + 6; y++) put(x, y, -11, B.BLACKSTONE ?? B.STONE_BRICKS);
function spruce(x, z, h = 7) {
  for (let y = GY; y < GY + h; y++) put(x, y, z, B.SPRUCE_LOG);
  for (let dy = 2; dy <= h + 1; dy++) { const r = dy > h - 1 ? 1 : dy % 2 ? 2 : 1 + (dy < h - 2 ? 1 : 0); for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) if ((dx || dz || dy >= h) && Math.abs(dx) + Math.abs(dz) <= r + 1) put(x + dx, GY + dy, z + dz, B.SPRUCE_LEAVES); }
}
for (const [x, z, h] of [[-9, -17, 8], [-3, -19, 9], [7, -18, 8], [13, -16, 7], [-16, -13, 7], [17, -20, 9], [-21, -19, 8], [1, -23, 9]]) spruce(x, z, h);
// crates by the fire
put(5, GY, -5, B.BARREL); put(6, GY, -5, B.SPRUCE_PLANKS); put(6, GY + 1, -5, B.BARREL);
// ---- round 04: the hall of the court, 25 m from the watch-post and walled from it (acts V-VII). Its walls are dark and
// cold behind the heads (a wall of the skin's hue swallows them); the hangings are high, over the heads
const HX = [16, 32], HZ = [18, 30];
for (let x = HX[0]; x <= HX[1]; x++) for (let z = HZ[0]; z <= HZ[1]; z++) put(x, 2, z, (x + z) % 2 ? B.POLISHED_DEEPSLATE ?? B.STONE_BRICKS : B.DEEPSLATE_TILES ?? B.STONE_BRICKS);
for (let y = GY; y < GY + 8; y++) {
  for (let x = HX[0]; x <= HX[1]; x++) put(x, y, HZ[0], (x - HX[0]) % 4 === 0 ? B.POLISHED_BLACKSTONE_BRICKS ?? B.STONE_BRICKS : B.DEEPSLATE_BRICKS ?? B.STONE_BRICKS);
  for (let z = HZ[0]; z <= HZ[1]; z++) { put(HX[0], y, z, B.DEEPSLATE_BRICKS ?? B.STONE_BRICKS); put(HX[1], y, z, B.DEEPSLATE_BRICKS ?? B.STONE_BRICKS); }
}
for (const x of [18, 21, 25, 29]) for (let y = GY + 3; y < GY + 7; y++) put(x, y, HZ[0] + 1, y === GY + 3 ? B.GOLD_BLOCK ?? B.RED_WOOL : B.RED_WOOL); // hangings, a gold hem
for (const x of [18, 29]) for (let y = GY; y < GY + 8; y++) put(x, y, 20, B.STRIPPED_DARK_OAK_LOG ?? B.DARK_OAK_LOG); // two pillars flank the court
for (const x of [17, 29]) { put(x, GY, 24, B.POLISHED_BLACKSTONE_BRICKS ?? B.STONE_BRICKS); } // the braziers' stands
meshWorld(stage, { surfaces: { pbr: true } });
Object.assign(stage, addSkyAndHorizon(stage, [
  [0, -170, 0, 1, 18, 0x3a4668, 2], [170, 0, 1, 0, 14, 0x445078, 4], [-170, 0, 1, 0, 14, 0x3e4a70, 6], [0, 170, 0, -1, 16, 0x38446a, 8],
]), { groundAt: () => GY });

// The look is the cinematic-look skill's (film/guides/CINEMATIC_LOOK.md, src/cinema/cineLook.js): every shot names a
// look and the face it is lit for; the rig places key, fill and rim round the camera and sets sky, haze, bloom and lens.
const rig = createLookRig(stage);
const fire = rig.practical({ at: [3.2, GY + .45, -5.4], color: '#ff9a40', intensity: 22, distance: 16, size: [.7, .6, .5], glow: 2.5, unlit: null });
// the hall's own light (round 04): two braziers in front of the court; the natural look is told of them (sources)
const BRAZIERS = [[17.5, GY + 1.3, 24.5], [29.5, GY + 1.3, 24.5]].map(at => rig.practical({ at, color: '#ff9a48', intensity: 14, distance: 11, size: [.5, .35, .5], glow: 2.4, unlit: null }));
const HALL = (subject, extra = {}) => ({ name: 'natural', subject, time: 'interior', side: 'face', sources: BRAZIERS, air: AIR, ...extra });
const DUSK = { // only for a shot without a look (none here)
  sun: [-.55, .42, .72], sunColor: 0xffc79a, sunI: 2.5, hemiSky: 0x6f8fe0, hemiGround: 0x4a3c5a, hemiI: 1.35,
  top: 0x1d2c66, horizon: 0xe08a6a, glow: 0xffb070, fog: 0x8a7aa8, exposure: 1.08, hills: 0x3a4668, focus: [0, 3, 0],
};
const light = (sceneName, t) => {
  fire.set?.(1 + .12 * Math.sin(t * 11.3) + .08 * Math.sin(t * 23.7 + 1));
  BRAZIERS.forEach((b, i) => b.set?.(1 + .1 * Math.sin(t * 9.7 + i * 2) + .07 * Math.sin(t * 21.3 + i)));
  if (shots.findLast(sh => t >= sh.at)?.look) return; // the rig lights it (stage.onFrame)
  rig.off(); applyLook(stage, DUSK, { fogNear: 30, fogFar: 150 });
};

// ------------------------------------------------------------------ the cast (our own): Wren, a scout; Bram, a gate sergeant
const { wren, bram } = buildCast();
const cast = [wren, bram];
for (const a of cast) scene.add(a);
// the court (round 04): each figure carries its own face and the same person on today's one layout
const court = buildCourt(), courtList = COURT_LINE.map(n => court[n]), everyone = [...cast, ...courtList];
for (const a of courtList) { scene.add(a); a.visible = false; }
/** before: the painted face and no pieces; after: the skin plane and the pieces. */
function faceMode(acting) { for (const a of cast) a.userData.faceMode(acting); }

// ------------------------------------------------------------------ the faces, written from the story
const D = await createDirector({ story, stage, cast: everyone, audioDir: null }); // it reads each line's length; the script needs them
const UP = v(2.4, GY + 5.2, 9);           // what they hear and then see: above and behind the lens
const GROUND = v(-.1, GY + .25, 2.4);     // where her eyes hang while she is groggy: the ground toward the lens
const ASIDE = v(5.5, GY + 1.75, 6);       // act II: he watches something off to his left first
const FRONT = v(.1, GY + 1.85, 8);        // then what is in front of him
const ROAD = v(.5, GY + 1.75, 9);         // act III's last shot: the road they will hold, past the lens
const LENS4 = v(0, GY + 1.55, 4.2);       // act IV: the sheet looks at the lens
const WRY = { lidU: .12, lidL: 0, browY: .35, browAsym: .6, browTilt: -4, smile: .3, smirk: .7, mouthW: 2.1, headRoll: .06, headPitch: .05 }; // open and amused: the scowl has somewhere to come from
// The film's cuts. The faces are written knowing them (no blink on a cut; a change is seen whole, 4 frames or more
// inside a shot, or is there when the shot opens), and each is placed against the face it cuts to: to him 0.45 s before
// his start, to her 0.25 s before her scowl, to him 0.3 s before his smile, to the two of them 0.25 s before his scowl.
const TWO_AT = A3 + 7.6; // act III's two-shot
// the court: where each stands in the line (left to right as the lens sees it) and, in act VII, with the other of its pair
// (2026-12-16, the scout's INTO: eight people .87-1.03 m apart, each with an elbow out and a hand at the belt, had an upper arm 11-12 cm in the next one's forearm for
//  16 stretches; they stand 1.25 m apart now (the same middle, 23.3), in the line and in the pairs. The braziers and the dolly follow.)
const COURT_GAP = 1.25, COURT_X0 = 23.3 - 3.5 * COURT_GAP;
const LINE_X = n => COURT_X0 + COURT_LINE.indexOf(n) * COURT_GAP, LINE_Z = 22;
const PAIR_AT = n => A7 + COURT_PAIRS.findIndex(p => p.includes(n)) * PAIR;
const PAIR_PLACE = { // [x, z, yaw]: the left one of a pair turns to its right (yaw > PI), the right one to its left
  // the chancellor half a step behind, at his shoulder: at [22.6, 21.7] the emperor's crowned head covered his right
  // eye and brow from 42.5 s (the face check's OCCLUDED, 2026-12-04): a face that acts is seen whole
  emperor: [COURT_X0 + 2 * COURT_GAP, 22.0, PI + .14], chancellor: [COURT_X0 + 3 * COURT_GAP, 21.8, PI - .62],
  queen: [COURT_X0 + 4 * COURT_GAP, 22.0, PI + .45], consort: [COURT_X0 + 5 * COURT_GAP, 22.05, PI - .5],
  veteran: [COURT_X0 + 6 * COURT_GAP, 22.0, PI + .42], recruit: [COURT_X0 + 7 * COURT_GAP, 22.1, PI - .5],
  // (the stooped regent's forearm still met the lord's 7 cm at his gap: he stands .15 m further out, in this pair only)
  regent: [COURT_X0 - .15, 22.0, PI + .45], lord: [COURT_X0 + COURT_GAP, 22.0, PI - .4],
};
const COURT_LENS = v(23.3, GY + 1.75, 26.5); // in the line-ups each looks at the lens's line
const AHEAD = { emperor: v(21.4, GY + 1.95, 27), queen: v(23.2, GY + 1.9, 27), veteran: v(25.2, GY + 1.8, 27), lord: v(20.4, GY + 1.8, 27) };
const CUTS = [A1, A2, A3, A3 + 1.05, A3 + 5.0, A3 + 6.8, TWO_AT, A4, A5, A6, ...COURT_PAIRS.map((_, i) => A7 + i * PAIR)];
const script = faceScript({
  cast: { wren, bram, ...court }, lines: story.lines, duration: END, opening: { wren: 'groggy', bram: 'calm' }, cuts: CUTS,
  beats: [
    // Act I (the reference's beats, from the shot's start: his head comes up at 0.83 s in 6 frames, a beat of 4-5
    // frames, the mouth and the brows at 1.20, the blink at 1.33, wide eyes at 1.47; her own mouth beats before and after)
    { t: 0, who: 'bram', emotion: 'calm', look: 'wren' }, { t: 0, who: 'wren', emotion: 'groggy', look: GROUND },
    { t: A1 + .85, who: 'bram', emotion: 'notice', look: UP, blink: false, tempo: .7 },
    { t: A1 + 1.45, who: 'bram', emotion: 'alarm' },
    { t: A1 + 1.7, who: 'wren', emotion: 'notice', look: UP, tempo: 1.4, blink: false }, // one blink, with the alarm: two in half a second is a flutter
    { t: A1 + 2.2, who: 'wren', emotion: 'alarm', amount: .9 },
    // Act II (the reference: a cocked brow and a look aside for 6 frames, the eyes to the front, then the brows drop in
    // 4 frames with the head dipping)
    { t: A2, who: 'bram', emotion: WRY, look: ASIDE, snap: true },
    { t: A2 + 1.3, who: 'bram', emotion: WRY, look: FRONT, blink: false },
    { t: A2 + 1.42, who: 'bram', emotion: 'resolve', blink: false },
    // Act III opens on a worried scout and a calm sergeant; the lines do the rest
    { t: A3, who: 'wren', emotion: 'fear', amount: .5, look: 'bram', snap: true }, { t: A3, who: 'bram', emotion: 'calm', look: 'wren', snap: true },
    // ... and the last shot: he says it to her, then his eyes go to the road; she smiles at him, then looks where he looks
    { t: A3 + 8.85, who: 'bram', emotion: 'resolve', look: ROAD, blink: false, amount: .9 },
    { t: A3 + 9.5, who: 'wren', emotion: 'smile', look: ROAD },
    // Act IV: the sheet
    { t: A4, who: 'wren', emotion: 'neutral', look: LENS4, snap: true },
    ...SHEET.map((emotion, i) => ({ t: A4 + .25 + i * STEP, who: 'wren', emotion })),
    // Acts V and VI: the line-ups. Each at rest, looking down the lens's line: the faces as they are made, and the
    // bearing each carries (the emperor's chin up, the regent's heavy lids, the consort's thin smile)
    ...COURT_LINE.flatMap(who => [{ t: A5, who, emotion: 'neutral', look: COURT_LENS, snap: true }, { t: A6, who, emotion: 'neutral', look: COURT_LENS, snap: true }]),
    // Act VII: each pair opens with the speaker turned to the other and the listener looking ahead; the lines do the rest
    ...COURT_PAIRS.flatMap(([a, b]) => {
      const line = story.lines.find(l => (l.face === a && l.to === b) || (l.face === b && l.to === a)), speaker = line.face, listener = speaker === a ? b : a, t = PAIR_AT(a);
      return [{ t, who: speaker, emotion: 'neutral', look: listener, snap: true }, { t, who: listener, emotion: 'neutral', look: AHEAD[listener] ?? AHEAD[speaker] ?? COURT_LENS, snap: true }];
    }),
  ],
});

// ------------------------------------------------------------------ staging
// One director per staging, chosen by the SHOT (shot.scene), never by the clock. The renderer poses a frame at several
// moments inside its shutter; a director that switches staging at a time poses the last act under the new shot's
// camera on the frames at a cut (round 01: see-through heads at 3.20 s). The engine clamps the shutter to the shot now
// (cineLens.js shutterTime); staging by shot is right in any case.
const PLACE = { // where each is, per staging: [x, z, yaw]
  one: { wren: [-.82, .5, PI - .72], bram: [.68, -.15, PI - .5] }, // she lies across the frame, her legs to the lens's left; he kneels over her
  two: { bram: [.72, .3, PI + .16] }, // the face 18 degrees off the lens: a three-quarter view, both eyes seen
  three: { wren: [-.97, .3, PI + .8], bram: [.97, .3, PI - .8] },   // (2026-12-16: .25 m further apart each, the INTO: their far arms crossed behind them, 11 cm; the lenses at their shoulders go with them)
  // the two-shot: the same places, the bodies 19 degrees from square to the lens. With the heads taking 0.45 of each
  // look, a head is about 35 degrees off the lens and the eyes at their reach: more face than side on both
  threeOut: { wren: [-.97, .3, PI + .33], bram: [.97, .3, PI - .33] },
  four: { wren: [0, 0, PI] },
};
/** The body answers the face: script.impulse is > 0 on a start (up and back), < 0 on a set jaw (down and forward). */
const answer = (name, t) => { const i = script.impulse(name, t); return { lean: -.07 * i, shrug: .028 * Math.max(0, i), spine: -.05 * i }; };
function faces(t, acting, headShare = .6, cheat = null) {
  // only who this staging posed is seen: the director hides everyone each frame and D.still shows who it poses. Round
  // 04 showed both of the watch-post here, and in act IV Bram, never posed there, stood where act III left him, in
  // front of the lens, his head turned by every frame's look on top of the last ("is turning crazy": applyFace adds
  // the look's turn to a head its pose has just set)
  const posed = cast.filter(a => a.visible);
  for (const a of posed) a.updateMatrixWorld(true);
  faceMode(acting);
  // the faces: eyes, lids, brows, mouth and the head's share of each look, after the bodies are posed. The "before"
  // part leaves them to the director's own track (one expression, its blink), as the films did
  if (acting) script.apply(t, posed.map(a => a.name), { headShare, cheat });
  for (const a of cast) if (a.visible) { a.updateMatrixWorld(true); watchLayers(a, WATCH); }
}
function ground(t, acting) {
  // she lies back on her elbows: the upper arms straight down from the shoulders, the forearms along the ground. The
  // rig's floor poses put legs half in the ground, so each figure is lifted by what its pose sinks (round-01 study)
  const [wx, wz, wy] = PLACE.one.wren, [bx, bz, by] = PLACE.one.bram, w = answer('wren', t), b = answer('bram', t);
  const rise = smooth(A1 + 2.35, A1 + 3.4, t); // she pushes herself up a little as she sees it
  D.still(wren, wx, wz, wy, t, { y: GY + .07, sitFloor: 1, sitKnee: .12, lean: -1.08 + .2 * rise + w.lean, spine: .36, headPitch: -.62 + .2 * rise, armL: [-.83 + .2 * rise, -.28], armR: [-.83 + .2 * rise, .28], elbowL: 1.62, elbowR: 1.62, twist: .14 }); // (2026-12-16, the scout's SUNK: her propping forearm was 9-10 cm in the ground; the upper arms swing .2 rad less back and the elbows bend .2 more, so the forearms lie on it)
  const up = smooth(A1 + .95, A1 + 1.5, t); // his chest comes up with his head
  D.still(bram, bx, bz, by, t, { y: GY + .1, kneel: 1, lean: .5 - .16 * up + b.lean, spine: .2 - .1 * up + b.spine, shrugL: b.shrug, shrugR: b.shrug, armR: [.85 - .3 * up, .1], elbowR: .5, armL: [.2, -.1], elbowL: .5, twist: .16 - .1 * up });
  faces(t, acting);
}
const STAGING = {
  before: t => ground(t, false),
  act1: t => ground(t, true),
  act2: t => {
    const [bx, bz, by] = PLACE.two.bram, k = smooth(A2 + 1.5, A2 + 1.95, t), b = answer('bram', t); // his fist comes up to the chest with the brows, on the side away from the lens, under the chin line
    D.still(bram, bx, bz, by, t, { lean: .03 + .04 * k + b.lean, spine: b.spine, twist: -.08 * k, armL: [.2 + .5 * k, .08 - .2 * k], elbowL: .3 + 1.25 * k, armR: [.05, .08], elbowR: .2 });
    faces(t, true);
  },
  act3: t => talk(t, PLACE.three, .6),
  // the two-shot: the heads take less of each look and each looks 0.45 m past the other toward the lens (the tool's
  // cheat, 26 degrees: 0.7 m was 39, over the check's 30): the heads are 25 degrees off the lens, more face than side, and the eyes still go across
  act3two: t => talk(t, PLACE.threeOut, .45, { toward: v(0, GY + 1.5, 3.05), by: .45 }),
  act4: t => {
    const [wx, wz, wy] = PLACE.four.wren, w = answer('wren', t);
    D.still(wren, wx, wz, wy, t, { tilt: .02, lean: w.lean, spine: w.spine, shrugL: w.shrug, shrugR: w.shrug, legR: .06, kneeR: .1, armL: [.05, -.08], armR: [.05, .08] });
    faces(t, true);
  },
  // round 04: the court
  courtBefore: t => courtStage(t, 'before'),
  courtAfter: t => courtStage(t, 'after'),
  ...Object.fromEntries(COURT_PAIRS.map((pair, i) => ['pair' + i, t => courtStage(t, 'after', pair)])),
};
/** How each of the court stands, so the role reads in the body too: the emperor's chest out and a hand at his belt, the
 *  chancellor's hands clasped, the queen's folded, the consort's weight on one hip, the lord's thumbs in his belt, the
 *  regent stooped, the veteran's weight back on a wide stance, the recruit's shoulders up. */
const STANCE = {
  emperor: { lean: -.05, spine: -.04, armL: [.35, -.2], elbowL: 1.2, armR: [.08, .1], elbowR: .25, legR: .05 },
  chancellor: { lean: .07, spine: .05, armL: [.5, .16], elbowL: 1.55, armR: [.5, -.16], elbowR: 1.55 },
  queen: { lean: -.02, armL: [.42, .2], elbowL: 1.35, armR: [.42, -.2], elbowR: 1.35 },
  consort: { tilt: .05, twist: .1, legR: .1, kneeR: .16, armL: [.3, -.18], elbowL: 1.15, armR: [.06, .12], elbowR: .2 },
  lord: { lean: -.03, legR: .1, armL: [.3, -.17], elbowL: 1.2, armR: [.28, .17], elbowR: 1.2 },
  regent: { lean: .13, spine: .12, armL: [.14, -.06], elbowL: .5, armR: [.3, .06], elbowR: .9 },
  veteran: { lean: .02, legR: .14, kneeR: .06, armL: [.1, -.16], elbowL: .25, armR: [.3, .17], elbowR: 1.2 },
  recruit: { lean: -.02, shrugL: .03, shrugR: .03, armL: [.28, .14], elbowL: 1.05, armR: [.28, -.14], elbowR: 1.05 },
};
function courtStage(t, mode, pair = null) {
  for (const a of cast) a.visible = false;
  for (const n of COURT_LINE) {
    const fig = court[n], [x, z, yaw] = pair?.includes(n) ? PAIR_PLACE[n] : [LINE_X(n), LINE_Z, PI], b = answer(n, t), q = STANCE[n];
    D.still(fig, x, z, yaw, t, { ...q, lean: (q.lean ?? 0) + b.lean, spine: (q.spine ?? 0) + b.spine, shrugL: (q.shrugL ?? 0) + b.shrug, shrugR: (q.shrugR ?? 0) + b.shrug });
  }
  for (const a of courtList) { a.updateMatrixWorld(true); a.userData.faceMode(mode); }
  script.apply(t, COURT_LINE.filter(n => !pair || pair.includes(n)), { headShare: pair ? .5 : .35, ...(pair ? { cheat: { toward: courtCam.position, by: .35 } } : {}) });
  for (const a of courtList) { a.updateMatrixWorld(true); watchLayers(a, WATCH); }
}
const courtCam = { position: v(23.3, GY + 1.75, 24.4) }; // where the pair shots' lens stands, for the look's cheat (set by each shot)
function talk(t, place, headShare, cheat) {
  const [wx, wz, wy] = place.wren, [bx, bz, by] = place.bram, w = answer('wren', t), b = answer('bram', t);
  // nobody stands square: her weight on one leg and a hand at her belt, his thumbs hooked in his; the director's
  // gestures (story.gestures) move the speaker's free hand and the listener's shoulders with the voice
  D.still(wren, wx, wz, wy, t, { lean: .06 + w.lean, spine: w.spine, shrugL: w.shrug, shrugR: w.shrug, tilt: .035, twist: .1, legR: .08, kneeR: .12, armL: [.35, -.2], elbowL: 1.15, armR: [.18, .14], elbowR: .5 }); // both hands placed: a free arm takes the whole talking gesture, up beside the face
  D.still(bram, bx, bz, by, t, { lean: -.02 + b.lean, spine: b.spine, shrugL: b.shrug, shrugR: b.shrug, tilt: -.03, twist: -.08, legR: .07, kneeR: .1, armL: [.3, -.16], elbowL: 1.2, armR: [.28, .16], elbowR: 1.2 });
  faces(t, true, headShare, cheat);
}
D.expressions('wren', [[0, 'bored']]); D.expressions('bram', [[0, 'worried']]);

// ------------------------------------------------------------------ shots
const eyes = (a, dy = 0) => { const p = eyePoint(a, new T.Vector3()); p.y += dy; return p; };
// Where the lens aims at a face over his shoulder: the eyes, not shaking with them (2026-12-17, the scout's JITTER, film/README.md: the lens's aim
// turned round by 0.93 % of the picture at 14.96 and 16.13 s in "III: she is sure", a lone 1.9-2.2 % in "she speaks" and "he listens": the eyes snap with a
// head turn and the lens snapped with them). The eyes are read as the shot's own staging poses them, once for the shot, over its frames and four each side
// (the stage is put back as it was), and the lens aims at their mean over nine frames about this one: it finds her eyes through every turn of her head
// and the aim moves over those nine frames, not in one.
const AIM_W = 4, aimTables = new Map();
const eyesAt = (name, actor, dy, t) => {
  const F = 1 / story.fps, i = shots.findIndex(s => s.name === name), shot = shots[i], end = shots[i + 1]?.at ?? story.duration;
  if (!aimTables.has(name)) {
    const a = shot.at - AIM_W * F, n = Math.round((end - shot.at) / F) + 2 * AIM_W + 1, arr = [];
    for (let k = 0; k < n; k++) { STAGING[shot.scene](a + k * F); arr.push(eyePoint(actor, new T.Vector3())); }
    STAGING[shot.scene](t); aimTables.set(name, { a, arr });
  }
  const { a, arr } = aimTables.get(name), c = Math.round((t - a) / F), p = new T.Vector3(); let n = 0;
  for (let k = c - AIM_W; k <= c + AIM_W; k++) { p.add(arr[Math.max(0, Math.min(arr.length - 1, k))]); n++; }
  p.multiplyScalar(1 / n); p.y += dy; return p;
};
// The key of a face stands past the face on the side it is turned to (the look rig's own `side: 'face'`, with
// faceLook's angle), and never behind the other figure: read once per shot from the face as it is `at` seconds into
// the shot, so it cannot move inside the shot. The lit air of the look starts behind the face (air.start).
const keys = new Map(), AIR = { start: 1.15 };
const lit = (name, look, actor, camPos, at = .5) => t => {
  if (!keys.has(name)) { // pose that moment, read the key, and put this frame's pose back
    const shot = shots.find(s => s.name === name);
    STAGING[shot.scene](shot.at + at);
    keys.set(name, faceLook(actor, camPos, { avoid: cast.filter(a => a.visible && a !== actor) }));
    STAGING[shot.scene](t);
  }
  return { name: look, subject: actor, air: AIR, ...keys.get(name) };
};
// Under the looks as they stand after their last round (cinematic-look round 03, its review's section 9):
// keyFace: the share of the key a look holds on the face (the look's own is 0.56). dusk: pinkDusk's rim band is a red
// line on dark hair and cloth at its own strength (0.45), so it is drawn at 0.3 and the faces take more of the key.
// Never a `fill` beside a `key` in one of these looks: the rig takes the two for a whole look and the frame throws.
const keyFace = (look, face) => t => { const l = look(t); return { ...l, key: { ...l.key, face } }; };
const dusk = look => t => ({ ...keyFace(look, .7)(t), rim: { edge: .3 } });
// low, 0.3 m off the ground; a push-in of a quarter and a pan to the face that acts (she slides out of the bottom
// of the frame, as the reference's second face does); his head whole from first to last (his crown is 1.9 m up)
// The lens tilts up as his head comes up (u), so his hair is never cut by the frame, and pushes in late (k squared):
// through the change both heads are in the frame, through the hold his face grows by 40 %.
// Through the change (0.9-2.7 s) the lens is 4 degrees wider: her mouth stays in the frame for her own notice and alarm.
const twoShot = (t, k) => { const u = smooth(.2, .36, k), kk = k * k, wide = u * (1 - smooth(.64, .82, k)); return { pos: v(.1 + .18 * k, GY + .32 + .06 * k, 3.15 - 1.05 * kk), look: v(.02 + .36 * k, GY + 1.3 + .13 * u + .23 * kk, 0), fov: 31 + 4 * wide, roll: -.03 }; };
const shots = rig.shots([
  { at: 0, scene: 'before', name: 'Before: painted faces', cam: (t, k) => twoShot(t, k * .2), look: dusk(lit('Before: painted faces', 'pinkDusk', bram, [.1, GY + .32, 3.1], 3)) },
  { at: A1, scene: 'act1', name: 'I: groggy, notices, alarm', cam: twoShot, look: dusk(lit('I: groggy, notices, alarm', 'pinkDusk', bram, [.2, GY + .35, 2.8], 2.4)) },
  // from below, tilted 12 degrees, a push-in; the cut comes 0.75 s after the scowl begins (the reference whips out after 8 frames)
  { at: A2, scene: 'act2', name: 'II: the brows drop', cam: (t, k) => ({ pos: v(.28 + .1 * k, GY + 1.18, 3.0 - .5 * k), look: eyes(bram, -.08), fov: 28, roll: .21 }), look: lit('II: the brows drop', 'goldenHour', bram, [.3, GY + 1.18, 2.8], 2.0) },
  // over his shoulder onto her as she speaks
  { at: A3, scene: 'act3', name: 'III: she speaks', cam: (t, k) => ({ pos: v(1.33 + .06 * k, GY + 1.5, 1.72), look: eyesAt('III: she speaks', wren, -.06, t), fov: 27 }), look: lit('III: she speaks', 'goldenHour', wren, [1.35, GY + 1.5, 1.7]) },
  // his face while she finishes: surprise, then doubt, then his own line. The lens stands 1.8 m behind her and 0.2 m
  // to her side: her head is just out of the frame (a lens level with her shoulder had her talking hand across it)
  { at: A3 + 1.05, scene: 'act3', name: 'III: he listens', cam: (t, k) => ({ pos: v(-1.2 - .04 * k, GY + 1.5, 2.1 - .25 * k), look: eyesAt('III: he listens', bram, -.1, t), fov: 28 }), look: lit('III: he listens', 'goldenHour', bram, [-1.22, GY + 1.5, 2.0]) },
  { at: A3 + 5.0, scene: 'act3', name: 'III: she is sure', cam: (t, k) => ({ pos: v(1.45, GY + 1.45, 1.58 - .18 * k), look: eyesAt('III: she is sure', wren, -.1, t), fov: 27, roll: -.04 }), look: keyFace(lit('III: she is sure', 'goldenHour', wren, [1.45, GY + 1.45, 1.5]), .45) }, // the hottest face of the film at the look's own 0.56 (lit cheek 145 of 255, forehead 153)
  { at: A3 + 6.8, scene: 'act3', name: 'III: he smiles', cam: (t, k) => ({ pos: v(-1.2, GY + 1.45, 2.0 - .2 * k), look: eyesAt('III: he smiles', bram, -.1, t), fov: 27, roll: .04 }), look: lit('III: he smiles', 'goldenHour', bram, [-1.2, GY + 1.45, 1.9]) },
  // the two of them: the side and the rim by his face, the key near the lens
  { at: TWO_AT, scene: 'act3two', name: 'III: the two of them', cam: (t, k) => ({ pos: v(.1 * k, GY + 1.5, 3.2 - .35 * k), look: v(0, GY + 1.66, .3), fov: 30 }), look: t => ({ ...lit('III: the two of them', 'goldenHour', bram, [0, GY + 1.5, 3.05], 1.2)(t), key: { az: 14, el: 28 }, bounce: { color: '#f2c8a8', intensity: 1.0, az: 20, el: -8 } }) }, // two faces turned to each other: the key near the lens lights both (past his face it left hers in shade, a cheek of 85), and a warm bounce beside the lens lifts the face turned from the key (hers: 81 without it)
  // the sheet: head-on, a slow arc of 14 degrees round her and a push-in
  { at: A4, scene: 'act4', name: 'IV: the catalogue', cam: (t, k) => { const a = lerp(-.14, .12, (t - A4) / (A5 - A4)); /* act IV ends where act V starts (round 04 added acts after it) */ return { pos: v(Math.sin(a) * (2.6 - .3 * k), GY + 1.6, Math.cos(a) * (2.6 - .3 * k)), look: eyes(wren, -.04), fov: 26 }; }, look: { name: 'goldenHour', subject: wren, side: 'face', key: { face: .5 }, air: AIR } }, // the look's own key (a key by hand is not needed here); a face square to the lens takes a little less of it
  // ---- round 04: the court. A dolly along the line at chest height, 3.5 m off: three or four people in the frame at a
  // time (at most five in focus), the face nearest the middle the subject. The same move twice: before, then after
  { at: A5, scene: 'courtBefore', name: 'V: one layout', cam: (t, k) => lineCam(t, A5), look: t => HALL(nearestFace(t, A5)) },
  { at: A6, scene: 'courtAfter', name: 'VI: every face its own', cam: (t, k) => lineCam(t, A6), look: t => HALL(nearestFace(t, A6)) },
  // the pairs: a two-shot at the eyes' height, 2.4 m off, a slow push-in: the two faces the same size, side by side
  ...COURT_PAIRS.map(([a, b], i) => ({ at: A7 + i * PAIR, scene: 'pair' + i, name: `VII: ${a} and ${b}`, cam: pairCam(a, b), look: HALL([court[a], court[b]]) })),
]);

/** The line-up's dolly: from the left end of the line to the right in the act's 4 s, 3.5 m off, at chest height. */
function lineCam(t, from) { const u = smooth(from, from + 4, t) * .7 + clamp((t - from) / 4) * .3, x = lerp(COURT_X0 + .15, COURT_X0 + 7 * COURT_GAP - .2, u); return { pos: v(x, GY + 1.72, LINE_Z + 3.5), look: v(x, GY + 1.66, LINE_Z), fov: 30 }; }
/** The face nearest the middle of the line-up's frame at t (the lens focuses on it). */
function nearestFace(t, from) { const x = lineCam(t, from).pos.x; return courtList.reduce((p, a) => Math.abs(LINE_X(a.name) - x) < Math.abs(LINE_X(p.name) - x) ? a : p, courtList[0]); }
/** A pair's two-shot: in front of the two heads' middle, 2.4 m off at the eyes' height, pushing in 0.3 m. */
function pairCam(a, b) {
  const cx = (PAIR_PLACE[a][0] + PAIR_PLACE[b][0]) / 2, cz = Math.max(PAIR_PLACE[a][1], PAIR_PLACE[b][1]);
  return (t, k) => { const pos = v(cx + .04 * k, GY + 1.76, cz + 2.45 - .3 * k); courtCam.position.copy(pos); return { pos, look: v(cx, GY + 1.79, cz - .15), fov: 30 }; };
}

// ------------------------------------------------------------------ labels: what each part shows, and the emotion on the sheet
function overlay(ink, t) {
  const act = story.acts.find(a => t >= a.from && t < a.to); if (!act) return;
  const a = Math.min(1, (t - act.from) / .3, (act.to - t) / .3);
  ink.save(); ink.globalAlpha = clamp(a); ink.font = '600 15px Georgia, "Microsoft YaHei"'; ink.textAlign = 'left'; ink.textBaseline = 'alphabetic';
  ink.fillStyle = 'rgba(8,10,14,.55)'; ink.fillRect(28, 50, ink.measureText(act.text).width + 24, 30); ink.fillStyle = '#f3dcae'; ink.fillText(act.text, 40, 71);
  if (t >= A4 + .25 && t < A5) {
    const i = Math.max(0, Math.min(SHEET.length - 1, Math.floor((t - A4 - .5) / STEP))), name = SHEET[i].toUpperCase(); // 6 frames after the beat: when the face is there
    ink.font = '600 30px Georgia'; ink.textAlign = 'center'; ink.fillStyle = 'rgba(8,10,14,.5)'; const w = ink.measureText(name).width; ink.fillRect(640 - w / 2 - 18, 596, w + 36, 44);
    ink.fillStyle = '#fff4dc'; ink.fillText(name, 640, 629);
  }
  if (t >= A5 && t < END) { // who each of the court is, under the face (projected each frame)
    ink.font = '600 14px Georgia'; ink.textAlign = 'center';
    const p = new T.Vector3(), cam = stage.camera, W = 1280, H = 720; // the overlay's own size (its labels are placed for 1280 x 720)
    for (const a of courtList) {
      if (!a.visible) continue;
      a.head.getWorldPosition(p); p.y -= .55; p.project(cam);
      if (p.z > 1 || Math.abs(p.x) > .95 || Math.abs(p.y) > .95) continue;
      const x = (p.x * .5 + .5) * W, y = (.5 - p.y * .5) * H, label = a.name.toUpperCase(), w = ink.measureText(label).width;
      ink.fillStyle = 'rgba(8,10,14,.5)'; ink.fillRect(x - w / 2 - 8, y - 15, w + 16, 21); ink.fillStyle = '#f3dcae'; ink.fillText(label, x, y);
    }
  }
  ink.restore();
}

// Theater Mode: every figure is drawn in a few calls (cineCompact.js). ?compact=0 draws the figures' own pieces; the checks' pages do too.
const compacted = compactCast(everyone, { rig });
await D.mount({ shots, directors: STAGING, reset: () => {}, light, grade: () => 'none', overlay });

window.pilot.cast = everyone;
window.pilot.faceScript = script;
// the control, meant (the scout's FROZEN, 2026-12-17): "Before: painted faces" shows the old faces as they were, one held pose, beside the acted ones
window.pilot.stillAllow = [{ who: 'bram', from: 0, to: A1, why: 'BEFORE: painted faces, the control (a face that does not act); the shot is the contrast with act I' }];
window.pilot.faceCuts = () => ({ cuts: CUTS, moved: script.moved }); // what the script snapped at a cut
/** check-film-faces.mjs: frozen faces, blinks, the declared emotion and look of every beat, features big enough.
 *  ?faces=held holds every face still (one pose, no blinks): the check must then fail (its own test of signal). */
const HELD = new URLSearchParams(location.search).get('faces') === 'held';
if (HELD) script.apply = () => { for (const a of everyone) if (a.visible) a.face.pose({}); };
/** What a pixel of the frame just drawn is (NDC x, y -> [r, g, b] 0-255): the check samples brows, lips, whites and skin. */
const pixel = new Uint8Array(4);
const sample = (x, y) => { const gl = stage.renderer.getContext(); gl.readPixels(Math.round((x * .5 + .5) * (gl.drawingBufferWidth - 1)), Math.round((y * .5 + .5) * (gl.drawingBufferHeight - 1)), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel); return [pixel[0], pixel[1], pixel[2]]; };
window.pilot.faceReport = (o = {}) => auditFaces({ script, renderFrame: t => window.pilot.renderFrame(t), camera: stage.camera, duration: story.duration, fps: story.fps, shotAt: t => shots.findLast(s => t >= s.at)?.at, sample, ...o });
/** The built face of an actor at t, measured (px of an 8-px face, degrees): for side-by-sides with the reference. */
window.pilot.faceMetrics = (name, times) => times.map(t => { window.pilot.renderFrame(t); const f = everyone.find(a => a.name === name), m = f.face.metrics(); return { t, emotion: f.userData.faceAct?.emotion, eyeOpen: +m.eyeOpen.toFixed(2), browHeight: +m.browHeight.toFixed(2), browTilt: +m.browTilt.toFixed(1), mouthOpen: +m.mouthOpen.toFixed(2), mouthCurve: +m.mouthCurve.toFixed(2), irisX: +m.irisX.toFixed(2), irisY: +m.irisY.toFixed(2), headPitch: +f.head.rotation.x.toFixed(3), headYaw: +f.head.rotation.y.toFixed(3) }; });

/** Flicker in pixels (cineFlicker.js, check-film-flicker.mjs): the film's camera at each time and close orbit views
 *  round each face at grazing angles, where pieces of the face would take turns if they lay flush. */
const FLICKER = createFlickerProbe({ renderer: stage.renderer });
window.pilot.flicker = ({ times = [4.6, 6.2, 8.6, 11.4, 15.9, 17.9, 21.9, 25.9, 30.9], orbit = true, depth, minPixels = 10, size } = {}) => {
  const keep = { ...DEPTH_STEP }; if (depth) Object.assign(DEPTH_STEP, depth);
  const out = [];
  try {
    for (const t of times) {
      window.pilot.renderFrame(t);
      for (const a of cast) {
        if (!a.visible) continue;
        const cams = [stage.camera, ...(orbit ? orbitViews(a, { camera: stage.camera }) : [])];
        for (const p of FLICKER([a], cams, { minPixels, size })) out.push({ t, actor: a.name, ...p });
      }
    }
  } finally { Object.assign(DEPTH_STEP, keep); }
  return out;
};

// ------------------------------------------------------------------ what the shared film checks read
const P = window.pilot;
/** Every head of the test, as built (headPieces): one box with its face painted on it, nothing round it but what is
 *  worn, no notch, no hole (auditFaceClosed). { name: findings }: every list empty when the heads are closed. */
P.headCheck = () => Object.fromEntries(everyone.map(f => [f.name, auditFaceClosed({ ...FACES, ...COURT_FACES }[f.name], { pieces: headPieces(f) }).map(x => `${x.kind}: ${x.text}`)]));
P.debug = { stage, cast: everyone, court, rig }; P.THREE = T; P.crowd = () => []; P.compact = Object.assign(compactPilot(), { cast: compacted }); P.watch = WATCH; // no instanced crowd here (check-film-crowdcam.mjs)
P.shotList = () => shots.map((s, i) => ({ name: s.name, scene: s.scene, at: s.at, end: shots[i + 1]?.at ?? story.duration, look: (typeof s.look === 'function' ? s.look(s.at) : s.look)?.name ?? null }));
/** check-film-solids.mjs: no actor's body and no lens inside a block of the set. */
const solidAt = (x, y, z) => !!stage.world.getVoxel(Math.floor(x), Math.floor(y), Math.floor(z));
const shown = o => { for (; o; o = o.parent) if (o.visible === false) return false; return true; };
P.checkSolids = async ({ from = 0, to = story.duration, step = 1 / 12, times } = {}) => {
  const found = [], box = new T.Box3(), m = new T.Box3(), s = new T.Vector3();
  const ts = Array.isArray(times) && times.length ? times : Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => +(from + i * step).toFixed(4));
  for (const t of ts) {
    P.renderFrame(t); scene.updateMatrixWorld(true);
    for (const a of everyone) {
      if (!a.visible) continue;
      box.makeEmpty();
      a.traverse(o => { if (o.isMesh && shown(o) && !o.material?.transparent) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); box.union(m.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld)); } });
      if (box.isEmpty()) continue;
      const b = box.clone().expandByVector(box.getSize(s).multiplyScalar(-.14)), lo = b.min, hi = b.max; let hit = null;
      for (const fx of [.3, .5, .7]) for (const fy of [.3, .55, .8]) for (const fz of [.3, .5, .7]) { const x = lo.x + (hi.x - lo.x) * fx, y = lo.y + (hi.y - lo.y) * fy, z = lo.z + (hi.z - lo.z) * fz; if (!hit && solidAt(x, y, z)) hit = [x, y, z].map(Math.floor); }
      if (hit) found.push({ what: a.name, through: `a block at ${hit}`, from: t, to: t });
    }
    const c = stage.camera.position; if (solidAt(c.x, c.y, c.z)) found.push({ what: 'the lens', through: `a block at ${[c.x, c.y, c.z].map(Math.floor)}`, from: t, to: t });
    await new Promise(r => setTimeout(r, 0));
  }
  return found;
};
