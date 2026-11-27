// The cinematic test reel (reelStory.js): one small set, two actors, four shots. It is rendered with the cinematic
// renderer by default; ?cine=off renders the same reel the old way, for side-by-side comparisons.
// The actors are bendy (cineRig.js: elbows, knees, waist, IK, squash); the hero's cape and the partner's ponytail
// are simulated, and chips fly at the landing and the parry (cineBake.js). ?bendy=off and ?physics=off turn those off;
// ?ragdoll knocks the partner down at the cut instead.
// The set has bounce light baked from its blocks (cineGI.js), normal, roughness and metalness maps made from the block
// textures (cineSurfaces.js), and the renderer draws light shafts. ?gi=off, ?surfaces=off and ?cine.shafts=0 turn
// those off.
// The shot list and the keyframed animation are data (reelEdit.json, cineTracks.js); test-reel.html?studio edits them.
import * as T from 'three';
import { BLOCKS as B, BLOCK_DEFS } from '../blocks.js';
import { REEL_STORY as story } from './reelStory.js';
import { createStage, meshWorld, addSkyAndHorizon, applyLook, rand } from './claudeStage.js';
import { makeActor, box, clamp, ease, lerp } from './claudeActors.js';
import { createDirector, v, at, E, Wd } from './claudeDirector.js';
import { createBake } from './cineBake.js';
import { bakeStageGI } from './cineGI.js';
import reelEdit from './reelEdit.json';

const query = new URLSearchParams(location.search), off = k => ['off', '0', 'false'].includes(query.get(k));
const BENDY = !off('bendy'), PHYSICS = !off('physics'), GI = !off('gi'), SURFACES = !off('surfaces');
// ?ragdoll: the cut knocks the partner off the ledge, limp, and they stay down (cineRagdoll.js); off by default, as the
// reel's partner laughs the cut off
const RAGDOLL = PHYSICS && query.has('ragdoll') && !off('ragdoll');

// ------------------------------------------------------------------ set
// A meadow at ground level y = 3, a cobblestone ledge one block up (x 0..4, z −2..3), and a stone hill to the north
// with a tunnel into a torch-lit chamber (tunnel x −1..1, z −11..−7; chamber x −4..4, z −17..−12).
const stage = await createStage({ seed: 404, chunks: 2, cine: true });
const { scene, put, fill } = stage;
const hill = (x, z) => z > -7 || z < -26 || Math.abs(x) > 14 ? 0 : Math.min(9, Math.round(4 + Math.min(z + 26, -7 - z) * .7 - Math.abs(x) * .25));
for (let x = -32; x < 32; x++) for (let z = -32; z < 32; z++) {
  const h = hill(x, z);
  for (let y = 0; y <= 2; y++) put(x, y, z, y === 2 && !h ? B.GRASS : y === 2 ? B.STONE : B.DIRT);
  for (let y = 3; y < 3 + h; y++) put(x, y, z, y === 2 + h && rand(x, z, 3) < .7 ? B.GRASS : B.STONE);
  if (!h && rand(x, z, 1) < .025 && Math.abs(x) > 5) put(x, 3, z, rand(x, z, 2) < .5 ? B.POPPY : B.DANDELION);
}
fill(0, 3, -2, 4, 3, 3, B.COBBLESTONE);
fill(-1, 3, -11, 1, 5, -7, B.AIR);           // tunnel
fill(-4, 3, -17, 4, 6, -12, B.AIR);          // chamber
fill(-4, 2, -17, 4, 2, -7, B.COBBLESTONE);   // a worked floor
for (const [x, z] of [[-4, -17], [4, -17], [-4, -12], [4, -12]]) fill(x, 3, z, x, 6, z, B.OAK_LOG); // pillars
for (const [x, z] of [[-3, -16], [3, -16], [-1, -12], [1, -12], [0, -9]]) put(x, 3, z, B.TORCH);
const tree = (x, z) => {
  const top = 7 + Math.floor(rand(x, z, 9) * 2);
  for (let y = 3; y <= top; y++) put(x, y, z, B.OAK_LOG);
  for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) for (let dy = -2; dy <= 1; dy++) if (Math.abs(dx) + Math.abs(dz) + Math.max(0, dy) * 1.5 <= 3.2 && (dx || dz || dy > 0) && rand(x + dx, z + dz, dy + 5) > .08) put(x + dx, top + dy, z + dz, B.OAK_LEAVES);
};
for (const [x, z] of [[-9, 6], [9, 9], [-14, -2], [14, 1], [-6, 14], [6, 18], [17, 12], [-17, 10], [12, -5], [-12, -6]]) tree(x, z);
const { lightSources } = meshWorld(stage, { lights: true, surfaces: SURFACES && { pbr: true } });
const groundAt = (x, z) => { const fx = Math.floor(x), fz = Math.floor(z); return fx >= 0 && fx <= 4 && fz >= -2 && fz <= 3 ? 4 : 3; };
Object.assign(stage, addSkyAndHorizon(stage, [[0, -170, 0, 1, 16, 0x8aa0a2, 1], [170, 0, 1, 0, 14, 0x8fa39a, 3], [-170, 0, 1, 0, 14, 0x8fa39a, 7], [0, 175, 0, -1, 16, 0x9fae98, 5]]), { groundAt });

// torch light: one warm point light per torch block, and one carried by the hero
const torchLights = lightSources.map(s => { const l = new T.PointLight(0xffa860, 0, 9, 2); l.position.copy(s.position).add(v(0, .25, 0)); scene.add(l); return l; });

// ------------------------------------------------------------------ cast
const CAPE = 0xa8322c, STICK = 0x8a6a42;
const hero = makeActor({ name: 'hero', scale: 1, bendy: BENDY, skin: '#d9a982', hair: '#3a2a1e', shirt: '#2f6f8f', pants: '#3b3f5c', sleeve: 6, belt: '#4b3626', face: { style: 'short', eyes: '#3b2617' },
  extras: a => {
    if (!PHYSICS) { const cape = new T.Group(); cape.position.set(0, .36, .14); a.torso.add(cape); box(cape, [.52, .95, .04], [0, -.47, .02], CAPE); a.props.cape = cape; }
    const sword = new T.Group(); sword.position.set(0, -.66, -.02); a.rightArm.add(sword); a.props.sword = sword;
    box(sword, [.07, .07, .26], [0, 0, 0], 0x5a3d24); box(sword, [.26, .06, .06], [0, 0, -.14], 0x8d9296);
    box(sword, [.09, .035, .78], [0, 0, -.56], new T.MeshStandardMaterial({ color: 0xdfe6ea, metalness: .9, roughness: .28 }));
    a.props.swordTip = new T.Object3D(); a.props.swordTip.position.set(0, 0, -.9); sword.add(a.props.swordTip);
    const torch = new T.Group(); torch.position.set(0, -.66, -.02); a.leftArm.add(torch); a.props.torch = torch;
    box(torch, [.07, .07, .5], [0, 0, -.15], 0x6b4a2c);
    box(torch, [.09, .09, .1], [0, 0, -.43], new T.MeshBasicMaterial({ color: new T.Color(2.4, 1.35, .5) })); // HDR: it blooms
    const flame = new T.PointLight(0xffa458, 0, 8, 2); flame.position.set(0, 0, -.5); torch.add(flame); a.props.flame = flame;
  } });
const partner = makeActor({ name: 'partner', scale: .97, bendy: BENDY, skin: '#e8bf9b', hair: '#5a3a22', shirt: '#6b8f3a', pants: '#4f4a46', hairLen: 5, face: { style: 'bangs', lashes: true, eyes: '#2f4a1e', lip: '#b07060' },
  extras: a => {
    // the practice stick, in two halves: the sword's cut snaps off the top half at BREAK (it stays broken)
    const stick = new T.Group(); stick.position.set(0, -.66, -.02); a.rightArm.add(stick);
    box(stick, [.06, .06, .45], [0, 0, -.075], STICK); a.props.stickTop = box(stick, [.06, .06, .45], [0, 0, -.525], STICK);
  } });
// The moment the cut breaks the stick. Everything about the break hangs off this one time, so the picture can never
// disagree with itself: the top half is in the hand before it and on the ground after it, for the rest of the film.
const BREAK = 5.13;
const cast = [hero, partner];
const D = await createDirector({ story, stage, cast, audioDir: null });
const { act, headPos } = D;

D.expressions('hero', [[0, 'calm'], [3.0, 'determined'], [5.4, 'excited'], [6.4, 'happy'], [8.7, 'knowing'], [10.6, 'curious'], [13.2, 'surprised']]);
D.expressions('partner', [[0, 'curious'], [4.3, 'worried'], [5.25, 'shock'], [6.0, 'joy'], [7.4, 'happy'], [8.6, 'warm']]);

// ------------------------------------------------------------------ blocking
const heroWalk = at([[0, -7, .5], [2.35, -1.05, .5], [3.3, .75, .5], [4.1, 2.2, .5]]);
const caveWalk = at([[10.5, 0, -4.5], [14.2, 0, -13.2]], { stride: .95 });
const PARTNER = { x: 3.75, z: .5 };

function directReel(t) {
  partner.props.stickTop.visible = !PHYSICS || t < BREAK; // whatever the shot: once broken, always broken (no physics: no break)
  if (t < 10.5) directLedge(t); else directCave(t);
}
function directLedge(t) {
  const w = heroWalk(t), q = { look: partner, lookAmt: .6 };
  hero.props.torch.visible = false; hero.props.flame.intensity = 0; hero.props.sword.visible = true;
  let speed = w.moving ? 1 : 0;
  // the jump: anticipation (crouch), flight (an arc up one block), landing (a squash that recovers)
  if (t >= 2.35 && t < 3.3) {
    const x0 = -1.05, x1 = .75;
    // the bendy rig crouches with the knees (feet planted), curls the spine and squashes; the rigid one bends at the hips
    if (t < 2.55) {
      const k = ease((t - 2.35) / .2);
      Object.assign(q, { x: x0, armL: [-.7 * k, -.1], armR: [-.7 * k, .1] }, BENDY
        ? { y: 3, crouch: .24 * k, lean: .18 * k, spine: .3 * k, elbowL: .5 * k, elbowR: .5 * k, squash: 1 - .06 * k }
        : { y: 3 - .14 * k, lean: .35 * k, legL: .35 * k, legR: .35 * k });
    } else if (t < 3.0) {
      const u = (t - 2.55) / .45, y = lerp(3, 4, u) + 4 * .62 * u * (1 - u), tuck = Math.sin(u * Math.PI);
      Object.assign(q, { y, x: lerp(x0, x1, ease(u * .9 + .05)), lean: .15 - .25 * tuck, armL: [2.4 - u * 1.4, -.35], armR: [2.4 - u * 1.4, .35], legL: .9 * tuck + .2, legR: -.1 + .5 * tuck,
        // stretched as it leaves the ground, round in the air, the shins tucked
        kneeL: 1.5 * tuck, kneeR: .5 + .9 * tuck, elbowL: .3, elbowR: .3, squash: 1 + .1 * (1 - u) ** 3, spine: -.12 * tuck });
      speed = 1;
    } else {
      const k = 1 - ease((t - 3.0) / .3);
      Object.assign(q, { x: x1, armL: [.6 * k, -.15], armR: [.6 * k, .15] }, BENDY
        ? { y: 4, crouch: .28 * k, lean: .2 * k, spine: .3 * k, elbowL: .2 + .6 * k, elbowR: .2 + .6 * k, squash: 1 - .13 * k * k }
        : { y: 4 - .12 * k, lean: .3 * k, legL: .4 * k, legR: .4 * k });
    }
    q.stride = 0; delete q.look;
  }
  // the swing: wind-up over the head, a hold, a fast cut down (one tenth of a second), follow-through, recovery
  if (t >= 4.0) {
    const up = ease((t - 4.0) / .55), cut = clamp((t - 5.0) / .16), rec = ease((t - 5.6) / .8);
    let arm = lerp(.35, 2.95, up); arm = lerp(arm, -.15, cut * cut); arm = lerp(arm, .5, rec);
    Object.assign(q, { armR: [arm, .12 - .18 * cut * (1 - rec)], armL: [lerp(.2, .9, up) * (1 - cut) + .2, -.2], lean: -.12 * up * (1 - cut) + .3 * cut * (1 - rec), twist: .25 * up * (1 - cut) - .3 * cut * (1 - rec),
      // wound up with the elbow folded and the back arched; the cut whips the elbow straight and drives the body down
      elbowR: 1.5 * up * (1 - cut) + .15, elbowL: .4 + .5 * up * (1 - cut), spine: -.1 * up * (1 - cut) + .2 * cut * (1 - rec), crouch: .14 * cut * (1 - rec),
      squash: 1 + .04 * up * (1 - cut) - .05 * cut * (1 - rec) });
  }
  const sx = q.x ?? w.x; delete q.x;
  act(hero, { ...w, x: sx, stride: speed * w.stride }, t, q);
  // without the cloth simulation, the cape is a board that trails behind with speed and flutters
  if (hero.props.cape) hero.props.cape.rotation.x = -(.08 + speed * .45 + (t > 2.55 && t < 3.0 ? .5 : 0) + Math.sin(t * 7.3) * .05 + Math.sin(t * 3.1) * .04);
  // the partner watches, flinches from the cut, then laughs it off
  const hit = clamp((t - 5.12) / .15), back = hit * (1 - ease((t - 5.5) / .9));
  act(partner, { x: PARTNER.x + back * .25, z: PARTNER.z, yaw: Wd, phase: 0, stride: 0 }, t, {
    look: hero, lookAmt: .8, lean: -.32 * back, armR: [.6 + 1.3 * back, -.1], armL: [.2 + 1.6 * back, .3 * back],
    elbowR: .3 + 1.0 * back, elbowL: .3 + 1.2 * back, spine: -.1 * back, crouch: .1 * back,
    headPitch: t > 7 && t < 10.5 ? Math.sin(t * 2.2) * .04 : 0,
  });
  // in the two-shot the hero turns toward the lens as the focus comes to him: the hero's headYaw track in reelEdit.json
}
function directCave(t) {
  const w = caveWalk(t);
  hero.props.torch.visible = true; hero.props.sword.visible = false;
  hero.props.flame.intensity = 1.6 + Math.sin(t * 23) * .12 + Math.sin(t * 37) * .08;
  act(hero, w, t, { armL: [1.0, -.1], elbowL: 1.0, look: v(Math.sin(t * .9) * 3, 5.2, -16), lookAmt: .55 });
  if (hero.props.cape) hero.props.cape.rotation.x = -(.08 + (w.moving ? .35 : 0) + Math.sin(t * 7.3) * .04);
}

// ------------------------------------------------------------------ light
const DAY = { sun: [-.55, .75, .45], sunColor: 0xfff0d6, sunI: 3.2, hemiSky: 0xdcecff, hemiGround: 0x7d7a52, hemiI: 1.7, top: 0x6fa6d8, horizon: 0xdcebee, glow: 0xfff2d0, fog: 0xcfe0e6, exposure: 1.05, hills: 0x8aa0a2, focus: [1, 3, 0] };
function light(name, t) {
  const cave = name === 'cave';
  // without bounce light the cave fakes its darkness by dimming the sky light everywhere (the daylight outside too);
  // with it, the sky light is hidden from the cave by the hill itself
  applyLook(stage, cave ? { ...DAY, hemiI: GI ? DAY.hemiI : .55, focus: [0, 3, -8] } : DAY, { sunI: cave ? 3.0 : DAY.sunI });
  for (const l of torchLights) l.intensity = cave ? 2.2 + Math.sin(t * 19 + l.position.x * 3) * .15 : 0;
}

// ------------------------------------------------------------------ physics
// The hero's cape is cloth hung from the shoulders, kept off the back and legs; the partner's ponytail is a spring
// bone; chips fly where the hero lands and where the sword breaks the partner's stick, and the stick's top half falls.
let physics = null;
if (PHYSICS) {
  physics = createBake({ duration: story.duration });
  // knocked down by the cut, just after the stick breaks: shoved back off the ledge, the blow at the chest
  if (RAGDOLL) physics.ragdoll({ actor: partner, at: BREAK + .02, push: [1.4, .6, 0], hit: { point: 'neck', velocity: [3, 1.5, -.5] }, ground: groundAt });
  const chest = hero.bendy?.chest ?? hero.torso, chestY = hero.bendy ? .46 : .36; // the cape's top edge, in the chest's frame
  const body = a => [{ object: a.torso, center: [0, 0, 0], half: [.25, .375, .125] },
    ...[a.leftLeg, a.rightLeg].map(leg => ({ object: leg, center: [0, -.19, 0], half: [.12, .19, .12] })),
    ...(a.bendy ? [a.bendy.kneeL, a.bendy.kneeR].map(knee => ({ object: knee, center: [0, -.19, 0], half: [.12, .19, .12] })) : [])];
  const breeze = t => t > 10.5 ? [0, 0, 0] : [1.1 + Math.sin(t * .7) * .7, 0, -.5 + Math.sin(t * 1.3) * .3];
  physics.cloth({ object: chest, top: [[-.25, chestY, .15], [.25, chestY, .15]], cols: 7, rows: 11, length: .95, down: [0, -1, .1],
    colliders: body(hero), ground: groundAt, wind: breeze, drag: .6, lift: 1.4, color: CAPE, radius: .025, selfCollide: true });
  physics.chain({ object: partner.head, root: [0, .42, .27], dir: [0, -.95, .3], count: 6, length: .42, width: .1, shape: .03,
    colliders: [{ object: partner.head, center: [0, .25, 0], half: [.25, .25, .25] }, ...body(partner)], wind: breeze, drag: 1.2, color: 0x5a3a22 });
  const feet = () => v(hero.position.x, hero.position.y + .05, hero.position.z);
  physics.debris({ ground: groundAt, events: [
    { t: 3.02, at: feet, count: 16, speed: [1, 2.6], spread: .45, up: .4, size: [.04, .09], colors: [0x7a7a7a, 0x8f8f8f, 0x5f5f5f, 0x6b6b66], life: 3, seed: 3 },
    // the broken-off top half of the stick, thrown from where it was, turned as it was
    { t: BREAK, at: () => partner.props.stickTop.getWorldPosition(new T.Vector3()), orient: () => partner.props.stickTop.getWorldQuaternion(new T.Quaternion()),
      count: 1, size: [1, 1], shape: [.06, .06, .45], dir: [1, .9, .2], spread: .1, speed: [2.2, 2.2], spin: [6, 6], colors: [STICK], life: 60, seed: 5 },
    { t: BREAK, at: () => hero.props.swordTip.getWorldPosition(new T.Vector3()), dir: [1, .7, 0], count: 14, speed: [1.6, 3.4], spread: .5, size: [.03, .065], colors: [0x8a6a42, 0xa8824f, 0x6b4f30, 0xc9a66b], life: 3, seed: 11 },
  ] });
}

// ------------------------------------------------------------------ bounce light
// Baked for the day's sun over the meadow, the ledge and the hill with its cave.
let gi = null;
if (GI) {
  const started = performance.now();
  gi = { volume: bakeStageGI(stage, { min: [-24, 0, -28], max: [24, 16, 22], look: DAY }, { BLOCKS: B, BLOCK_DEFS }), sky: 1, bounce: .8 };
  console.log(`Bounce light baked in ${Math.round(performance.now() - started)} ms`);
}

// ------------------------------------------------------------------ shots
// the shots are in reelEdit.json: Walk and jump (0 s), The swing (4 s), Rack focus (7 s), Into the cave (10.5 s)
const directors = { day: directReel, cave: directReel };
const reset = () => {};
await D.mount({
  edit: reelEdit, directors, reset, light, grade: () => 'none', physics, gi,
  soundtrack: async () => ({ buffer: await new OfflineAudioContext(2, 48000 * story.duration, 48000).startRendering(), report: { silent: true } }),
  wavBase64: (await import('./claudeSound.js')).wavBase64,
});
