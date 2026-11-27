// Skill test for film/guides/FACIAL_ACTING.md: faces of separate pieces (cineFaceAct.js) that read at film distance
// and change inside a shot in the reference's order and time. The acts and the reference shots they are paired with are in
// facialActingStory.js; the cast is in facialActingCast.js. Everything a face does here comes from one faceScript: the
// beats of acts I, II and IV and the lines of act III (each with its emotion, whom it is said to and how the listener
// reacts). Nothing on a face is posed by hand. Each act is its own director (STAGING), chosen by the shot.
import * as T from 'three';
import { BLOCKS as B } from '../../blocks.js';
import { FACIAL_ACTING_STORY as story, SHEET, TIMES } from './facialActingStory.js';
import { createStage, meshWorld, addSkyAndHorizon, applyLook, rand } from '../claudeStage.js';
import { clamp, ease, lerp } from '../claudeActors.js';
import { createDirector, v } from '../claudeDirector.js';
import { watchLayers, DEPTH_STEP } from '../../outfitLayers.js';
// the layers' watch, fast (outfitLayers.js): the matrices were just made, and only pieces near a piece on another bone are compared
const WATCH = { fresh: true, quick: true };
import { compactCast, compactPilot } from '../cineCompact.js';
import { faceScript, auditFaces, eyePoint, faceLook } from '../cineFaceAct.js';
import { createLookRig } from '../cineLook.js';
import { createFlickerProbe, orbitViews } from '../cineFlicker.js';
import { buildCast } from './facialActingCast.js';

const PI = Math.PI;
const smooth = (a, b, x) => ease(clamp((x - a) / (b - a)));
const { act1: A1, act2: A2, act3: A3, act4: A4, end: END, sheetStep: STEP } = TIMES;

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
meshWorld(stage, { surfaces: { pbr: true } });
Object.assign(stage, addSkyAndHorizon(stage, [
  [0, -170, 0, 1, 18, 0x3a4668, 2], [170, 0, 1, 0, 14, 0x445078, 4], [-170, 0, 1, 0, 14, 0x3e4a70, 6], [0, 170, 0, -1, 16, 0x38446a, 8],
]), { groundAt: () => GY });

// The look is the cinematic-look skill's (film/guides/CINEMATIC_LOOK.md, src/cinema/cineLook.js): every shot names a
// look and the face it is lit for; the rig places key, fill and rim round the camera and sets sky, haze, bloom and lens.
const rig = createLookRig(stage);
const fire = rig.practical({ at: [3.2, GY + .45, -5.4], color: '#ff9a40', intensity: 22, distance: 16, size: [.7, .6, .5], glow: 2.5, unlit: null });
const DUSK = { // only for a shot without a look (none here)
  sun: [-.55, .42, .72], sunColor: 0xffc79a, sunI: 2.5, hemiSky: 0x6f8fe0, hemiGround: 0x4a3c5a, hemiI: 1.35,
  top: 0x1d2c66, horizon: 0xe08a6a, glow: 0xffb070, fog: 0x8a7aa8, exposure: 1.08, hills: 0x3a4668, focus: [0, 3, 0],
};
const light = (sceneName, t) => {
  fire.set?.(1 + .12 * Math.sin(t * 11.3) + .08 * Math.sin(t * 23.7 + 1));
  if (shots.findLast(sh => t >= sh.at)?.look) return; // the rig lights it (stage.onFrame)
  rig.off(); applyLook(stage, DUSK, { fogNear: 30, fogFar: 150 });
};

// ------------------------------------------------------------------ the cast (our own): Wren, a scout; Bram, a gate sergeant
const { wren, bram } = buildCast();
const cast = [wren, bram];
for (const a of cast) scene.add(a);
/** before: the painted face and no pieces; after: the skin plane and the pieces. */
function faceMode(acting) { for (const a of cast) a.userData.faceMode(acting); }

// ------------------------------------------------------------------ the faces, written from the story
const D = await createDirector({ story, stage, cast, audioDir: null }); // it reads each line's length; the script needs them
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
const CUTS = [A1, A2, A3, A3 + 1.05, A3 + 5.0, A3 + 6.8, TWO_AT, A4];
const script = faceScript({
  cast: { wren, bram }, lines: story.lines, duration: END, opening: { wren: 'groggy', bram: 'calm' }, cuts: CUTS,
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
  three: { wren: [-.72, .3, PI + .8], bram: [.72, .3, PI - .8] },
  // the two-shot: the same places, the bodies 19 degrees from square to the lens. With the heads taking 0.45 of each
  // look, a head is about 35 degrees off the lens and the eyes at their reach: more face than side on both
  threeOut: { wren: [-.72, .3, PI + .33], bram: [.72, .3, PI - .33] },
  four: { wren: [0, 0, PI] },
};
/** The body answers the face: script.impulse is > 0 on a start (up and back), < 0 on a set jaw (down and forward). */
const answer = (name, t) => { const i = script.impulse(name, t); return { lean: -.07 * i, shrug: .028 * Math.max(0, i), spine: -.05 * i }; };
function faces(t, acting, headShare = .6, cheat = null) {
  for (const a of cast) if (a.visible) a.updateMatrixWorld(true);
  faceMode(acting);
  // the faces: eyes, lids, brows, mouth and the head's share of each look, after the bodies are posed. The "before"
  // part leaves them to the director's own track (one expression, its blink), as the films did
  if (acting) script.apply(t, undefined, { headShare, cheat });
  for (const a of cast) if (a.visible) { a.updateMatrixWorld(true); watchLayers(a, WATCH); }
}
function ground(t, acting) {
  // she lies back on her elbows: the upper arms straight down from the shoulders, the forearms along the ground. The
  // rig's floor poses put legs half in the ground, so each figure is lifted by what its pose sinks (round-01 study)
  const [wx, wz, wy] = PLACE.one.wren, [bx, bz, by] = PLACE.one.bram, w = answer('wren', t), b = answer('bram', t);
  const rise = smooth(A1 + 2.35, A1 + 3.4, t); // she pushes herself up a little as she sees it
  D.still(wren, wx, wz, wy, t, { y: GY + .07, sitFloor: 1, sitKnee: .12, lean: -1.08 + .2 * rise + w.lean, spine: .36, headPitch: -.62 + .2 * rise, armL: [-1.03 + .2 * rise, -.28], armR: [-1.03 + .2 * rise, .28], elbowL: 1.42, elbowR: 1.42, twist: .14 });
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
  act3two: t => talk(t, PLACE.threeOut, .45, { toward: v(0, GY + 1.5, 2.8), by: .45 }),
  act4: t => {
    const [wx, wz, wy] = PLACE.four.wren, w = answer('wren', t);
    D.still(wren, wx, wz, wy, t, { tilt: .02, lean: w.lean, spine: w.spine, shrugL: w.shrug, shrugR: w.shrug, legR: .06, kneeR: .1, armL: [.05, -.08], armR: [.05, .08] });
    faces(t, true);
  },
};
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
  { at: A3, scene: 'act3', name: 'III: she speaks', cam: (t, k) => ({ pos: v(1.08 + .06 * k, GY + 1.5, 1.72), look: eyes(wren, -.06), fov: 27 }), look: lit('III: she speaks', 'goldenHour', wren, [1.1, GY + 1.5, 1.7]) },
  // his face while she finishes: surprise, then doubt, then his own line. The lens stands 1.8 m behind her and 0.2 m
  // to her side: her head is just out of the frame (a lens level with her shoulder had her talking hand across it)
  { at: A3 + 1.05, scene: 'act3', name: 'III: he listens', cam: (t, k) => ({ pos: v(-.95 - .04 * k, GY + 1.5, 2.1 - .25 * k), look: eyes(bram, -.1), fov: 28 }), look: lit('III: he listens', 'goldenHour', bram, [-.97, GY + 1.5, 2.0]) },
  { at: A3 + 5.0, scene: 'act3', name: 'III: she is sure', cam: (t, k) => ({ pos: v(1.2, GY + 1.45, 1.58 - .18 * k), look: eyes(wren, -.1), fov: 27, roll: -.04 }), look: keyFace(lit('III: she is sure', 'goldenHour', wren, [1.2, GY + 1.45, 1.5]), .45) }, // the hottest face of the film at the look's own 0.56 (lit cheek 145 of 255, forehead 153)
  { at: A3 + 6.8, scene: 'act3', name: 'III: he smiles', cam: (t, k) => ({ pos: v(-.95, GY + 1.45, 2.0 - .2 * k), look: eyes(bram, -.1), fov: 27, roll: .04 }), look: lit('III: he smiles', 'goldenHour', bram, [-.95, GY + 1.45, 1.9]) },
  // the two of them: the side and the rim by his face, the key near the lens
  { at: TWO_AT, scene: 'act3two', name: 'III: the two of them', cam: (t, k) => ({ pos: v(.1 * k, GY + 1.5, 2.95 - .35 * k), look: v(0, GY + 1.66, .3), fov: 30 }), look: t => ({ ...lit('III: the two of them', 'goldenHour', bram, [0, GY + 1.5, 2.8], 1.2)(t), key: { az: 14, el: 28 }, bounce: { color: '#f2c8a8', intensity: 1.0, az: 20, el: -8 } }) }, // two faces turned to each other: the key near the lens lights both (past his face it left hers in shade, a cheek of 85), and a warm bounce beside the lens lifts the face turned from the key (hers: 81 without it)
  // the sheet: head-on, a slow arc of 14 degrees round her and a push-in
  { at: A4, scene: 'act4', name: 'IV: the catalogue', cam: (t, k) => { const a = lerp(-.14, .12, (t - A4) / (END - A4)); return { pos: v(Math.sin(a) * (2.6 - .3 * k), GY + 1.6, Math.cos(a) * (2.6 - .3 * k)), look: eyes(wren, -.04), fov: 26 }; }, look: { name: 'goldenHour', subject: wren, side: 'face', key: { face: .5 }, air: AIR } }, // the look's own key (a key by hand is not needed here); a face square to the lens takes a little less of it
]);

// ------------------------------------------------------------------ labels: what each part shows, and the emotion on the sheet
function overlay(ink, t) {
  const act = story.acts.find(a => t >= a.from && t < a.to); if (!act) return;
  const a = Math.min(1, (t - act.from) / .3, (act.to - t) / .3);
  ink.save(); ink.globalAlpha = clamp(a); ink.font = '600 15px Georgia, "Microsoft YaHei"'; ink.textAlign = 'left'; ink.textBaseline = 'alphabetic';
  ink.fillStyle = 'rgba(8,10,14,.55)'; ink.fillRect(28, 50, ink.measureText(act.text).width + 24, 30); ink.fillStyle = '#f3dcae'; ink.fillText(act.text, 40, 71);
  if (t >= A4 + .25) {
    const i = Math.max(0, Math.min(SHEET.length - 1, Math.floor((t - A4 - .5) / STEP))), name = SHEET[i].toUpperCase(); // 6 frames after the beat: when the face is there
    ink.font = '600 30px Georgia'; ink.textAlign = 'center'; ink.fillStyle = 'rgba(8,10,14,.5)'; const w = ink.measureText(name).width; ink.fillRect(640 - w / 2 - 18, 596, w + 36, 44);
    ink.fillStyle = '#fff4dc'; ink.fillText(name, 640, 629);
  }
  ink.restore();
}

// Theater Mode: every figure is drawn in a few calls (cineCompact.js). ?compact=0 draws the figures' own pieces; the checks' pages do too.
const compacted = compactCast(cast, { rig });
await D.mount({ shots, directors: STAGING, reset: () => {}, light, grade: () => 'none', overlay });

window.pilot.cast = cast;
window.pilot.faceScript = script;
window.pilot.faceCuts = () => ({ cuts: CUTS, moved: script.moved }); // what the script snapped at a cut
/** check-film-faces.mjs: frozen faces, blinks, the declared emotion and look of every beat, features big enough.
 *  ?faces=held holds every face still (one pose, no blinks): the check must then fail (its own test of signal). */
const HELD = new URLSearchParams(location.search).get('faces') === 'held';
if (HELD) script.apply = () => { for (const a of cast) if (a.visible) a.face.pose({}); };
/** What a pixel of the frame just drawn is (NDC x, y -> [r, g, b] 0-255): the check samples brows, lips, whites and skin. */
const pixel = new Uint8Array(4);
const sample = (x, y) => { const gl = stage.renderer.getContext(); gl.readPixels(Math.round((x * .5 + .5) * (gl.drawingBufferWidth - 1)), Math.round((y * .5 + .5) * (gl.drawingBufferHeight - 1)), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel); return [pixel[0], pixel[1], pixel[2]]; };
window.pilot.faceReport = (o = {}) => auditFaces({ script, renderFrame: t => window.pilot.renderFrame(t), camera: stage.camera, duration: story.duration, fps: story.fps, shotAt: t => shots.findLast(s => t >= s.at)?.at, sample, ...o });
/** The built face of an actor at t, measured (px of an 8-px face, degrees): for side-by-sides with the reference. */
window.pilot.faceMetrics = (name, times) => times.map(t => { window.pilot.renderFrame(t); const f = cast.find(a => a.name === name), m = f.face.metrics(); return { t, emotion: f.userData.faceAct?.emotion, eyeOpen: +m.eyeOpen.toFixed(2), browHeight: +m.browHeight.toFixed(2), browTilt: +m.browTilt.toFixed(1), mouthOpen: +m.mouthOpen.toFixed(2), mouthCurve: +m.mouthCurve.toFixed(2), irisX: +m.irisX.toFixed(2), irisY: +m.irisY.toFixed(2), headPitch: +f.head.rotation.x.toFixed(3), headYaw: +f.head.rotation.y.toFixed(3) }; });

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
P.debug = { stage, cast, rig }; P.THREE = T; P.crowd = () => []; P.compact = Object.assign(compactPilot(), { cast: compacted }); P.watch = WATCH; // no instanced crowd here (check-film-crowdcam.mjs)
P.shotList = () => shots.map((s, i) => ({ name: s.name, scene: s.scene, at: s.at, end: shots[i + 1]?.at ?? story.duration, look: (typeof s.look === 'function' ? s.look(s.at) : s.look)?.name ?? null }));
/** check-film-solids.mjs: no actor's body and no lens inside a block of the set. */
const solidAt = (x, y, z) => !!stage.world.getVoxel(Math.floor(x), Math.floor(y), Math.floor(z));
const shown = o => { for (; o; o = o.parent) if (o.visible === false) return false; return true; };
P.checkSolids = async ({ from = 0, to = story.duration, step = 1 / 12, times } = {}) => {
  const found = [], box = new T.Box3(), m = new T.Box3(), s = new T.Vector3();
  const ts = Array.isArray(times) && times.length ? times : Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => +(from + i * step).toFixed(4));
  for (const t of ts) {
    P.renderFrame(t); scene.updateMatrixWorld(true);
    for (const a of cast) {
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
