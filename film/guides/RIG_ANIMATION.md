# Rig & Character Animation Guide

How Blockyland film figures are rigged, posed, driven from BVH motion capture, and coupled to animated Blockbench / glTF 2.0 props.

The three core modules live in `src/cinema/`:

| Module | What it provides |
| --- | --- |
| [`ironFigure.js`](../../src/cinema/ironFigure.js) | Sliced-box skinned `makeFigure(spec)` actors (built on [`cineRig.js`](../../src/cinema/cineRig.js)), stateless `poseFigure(fig, q)` with 3-axis wrists, clavicle shrug, 2-bone arm IK, `paintedFace` / `animeFace`, and `gazeForTarget` |
| [`cineBvh.js`](../../src/cinema/cineBvh.js) | ASCII `.bvh` parser (`parseBvh`), vector-space skeleton retargeter (`bvhToPoseKeys`, `bvhToTracks`, `sampleBvhPose`), and bundled `sampleSwordCleaveBvh` |
| [`cineGltfProp.js`](../../src/cinema/cineGltfProp.js) | Deterministic `GLTFLoader` + `AnimationMixer` wrapper (`loadGltfProp`, `findBone`, `update(t)`) with crisp `NearestFilter` textures and bundled `createSampleAnimatedGltf` |

What to do with these controls so a body acts (the pose library, timing, landings, idles) is
[`BODY_ACTING.md`](BODY_ACTING.md) (`src/cinema/cineActing.js`), which poses figures through `poseFigure`.

To inspect every feature live in WebGL, open `rig-showcase.html` via Vite (`?mode=compare`, `?mode=bvh`, `?mode=gltf`).

---

## 1. Coordinate System & Skeleton Hierarchy

All Blockyland film figures share the same local orientation conventions:

- **Forward:** `-Z` (`yaw = 0` looks along `-Z`; `yaw = Math.PI` faces `+Z`).
- **Right side:** `+X` (when facing `-Z`); left side is `-X`.
- **Up:** `+Y`.
- **Stateless posing:** `poseFigure(fig, q)` resets every bone back to rest (`armL/R`, `foreL/R`, `handL/R`, `legL/R`, `shinL/R`, `head`, `torso`, `chest`, `pelvis`) at the start of every call. Scrubbing forward or backward in time is 100% deterministic—never mutate limb rotations before calling `poseFigure`, because `poseFigure` will overwrite them.

Bone hierarchy created by `makeFigure(spec)`:

```
fig (THREE.Group, scaled by spec.scale)
 └── hips
      ├── legL ─► shinL (── foot)
      ├── legR ─► shinR (── foot)
      └── torso (pelvis lower-waist bone)
           └── chest (upper-waist bone, parent of upper body)
                ├── armL ─► foreL ─► handL (grip Object3D at palm)
                ├── armR ─► foreR ─► handR (grip Object3D at palm)
                └── head  ─► skull mesh + fig.face.plane
```

Exposed rig measurements on `fig`:
- `fig.legLen`, `fig.legJoint` (knee fraction, default `0.5`)
- `fig.armLen`, `fig.armJoint` (elbow fraction, default `0.5`), `fig.armGripDist` (elbow-to-palm reach), `fig.shoulderY`
- `fig.height` (total standing height at rest)

---

## 2. Building & Posing Actors (`ironFigure.js`)

### Creating a figure

```js
import { makeFigure, animeFace, poseFigure, gazeForTarget } from './ironFigure.js';

const fig = makeFigure({
  name: 'hero',
  scale: 1,
  leg:   { size: [.24, .75, .24], faces: { all: '#22304a' }, joint: .5 },
  torso: { size: [.50, .68, .28], faces: { all: '#1b47a4' }, waist: .35 },
  arm:   { size: [.22, .72, .22], faces: { all: '#1b47a4' }, joint: .5, hand: { size: [.20, .14, .20], faces: { all: '#d8a882' } } },
  head:  { size: [.48, .48, .48], faces: { all: '#d8a882' }, neck: 0 },
  face:  animeFace({ skin: '#d8a882', iris: '#2a7e56', brow: '#3a2010' }),
});
```

### Posing arms, wrists, clavicles, and torso

```js
poseFigure(fig, {
  x: 0, y: 3, z: 0, yaw: Math.PI,
  turn: 0.25,          // extra hip/body yaw added to yaw (> 0 turns right shoulder forward toward -Z)
  lean: 0.16,          // hip bow forward (+X/+pitch into -Z)
  spine: 0.12,         // extra upper-chest curl forward
  twist: 0.35,         // torso waist twist (> 0 drives right shoulder forward)
  tilt: -0.05,         // lateral torso roll
  legL: -0.35, kneeL: 0.28,
  legR:  0.42, kneeR: 0.48,
  armR:  [0.92, 0.25], // IMPORTANT: pass [x, z] or [x, z, y], never a bare number!
  elbowR: 0.48,        // > 0 folds forearm forward toward face
  wristR: [-2.05, 0.20, -0.48], // [rx, ry, rz] or scalar X-pitch on handR
  shrugR: 0.06,        // vertical clavicle heave in chest-local metres, clamped to [-0.04, 0.09]
  autoShrug: true,     // lifts shoulder automatically when arm raise exceeds 1.1 rad
});
```

**Important gotchas:**
1. **`armL` / `armR` must be arrays** (`[x, z]` or `[x, z, y]`): `fig.armL.rotation.set(armL[0], armL[2] ?? 0, armL[1], 'XYZ')`. Passing a scalar like `armR: 0.9` leaves `armR[0]` `undefined`. `x > 0` swings the arm forward and up toward `-Z`; `z > 0` swings `armR` outward away from the body (`z < 0` swings `armL` outward).
2. **Weapon blade orientation vs. `wristR`:** Most props attached to `fig.handR` (such as `sword()` in `brokenCastGemini4.js`) build the blade along local `+Y`, whereas the hanging arm points down `-Y`. Raising `armR` forward (`x > 0`) swings `-Y` forward and points `+Y` back toward the shoulder. To extend a `+Y` blade forward out of the fist, apply **negative** X wrist pitch (`wristR[0] < 0`, e.g., `wristR: [-1.4, ...]` to `[-2.2, ...]`). Positive `wristR[0]` curls the tip toward `+Z` (back toward the forearm).
3. **`crouch` preserves explicit lunges:** When `legL` and `legR` are omitted, `crouch` bends both knees symmetrically to keep feet planted. When explicit `legL`/`legR` are passed, `crouch` lowers `hips.position.y` into your custom lunge without erasing it.

### Eye gaze & facial expressions (`gazeForTarget` + `fig.face.set`)

`poseFigure` drives only the skeletal rig; facial pixels are updated separately via `fig.face.set(...)` (combined with expression presets from `EXPRESSIONS` in `src/cinema/claudeFace.js`):

```js
import { EXPRESSIONS } from './claudeFace.js';
import { poseFigure, gazeForTarget } from './ironFigure.js';

const [gazeX, gazeY] = gazeForTarget(fig, enemy.head); // accepts Vector3, [x,y,z], or Object3D
fig.face?.set({ ...EXPRESSIONS.fierce, gazeX, gazeY });
```

`gazeForTarget` transforms the target into `fig.head`-local space and returns normalized `[-1, 1]` offsets (`gx > 0` looks right in head frame; `gy` tracks vertical eye pitch relative to eye line). Note: if you combine `gazeForTarget` with BVH or torso twists, call `poseFigure` **first** so `fig.head` world transforms are up-to-date for the current frame.

### Two-bone arm IK (`ikL`, `ikR`)

Any hand can lock onto a world-space target (`THREE.Vector3`, `[x, y, z]`, or live `THREE.Object3D` such as a prop handle, wall ledge, or another actor's collar):

```js
poseFigure(fig, {
  x: 1.24, y: 3, z: 0.34, yaw: 1.15,
  ikR: leverGripObject3D,       // solved in chest-local frame via solveTwoBone
  poleR: [0, -0.35, 1],         // optional elbow pole direction (defaults to [0, -0.35, 1] down/back)
  wristR: [-0.45, 0, 0.2],      // still applies after IK so palm/tool aligns cleanly
});
```

- **Reach check:** Upper-to-palm reach is `fig.armLen * fig.armJoint + fig.armGripDist`. For standard human proportions (`armLen = 0.72`, `joint = 0.5`, `hand = 0.14`), total reach is `~0.72 m`. If a target lies outside reach, `solveTwoBone` extends the arm cleanly along the target ray, leaving a visible gap (`targetDist - reach`); move the actor closer or add `crouch`/`lean`/`twist` so shoulders stay within reach.

---

## 3. BVH Motion-Capture Retargeting (`cineBvh.js`)

`cineBvh.js` solves BVH clips independently of rest pose (T-pose, A-pose, Mixamo, CMU, SFU, Blender) by evaluating forward kinematics into world bone directions (`shoulder -> elbow`, `elbow -> hand`, `hip -> knee`, `knee -> ankle`, `pelvis -> chest`, `neck -> head`) and projecting those vectors directly into Blockyland torso/chest frames.

### Standard workflow

```js
import { parseBvh, bvhToTracks, sampleBvhPose, sampleSwordCleaveBvh } from './cineBvh.js';
import { poseFigure } from './ironFigure.js';

// Load your own .bvh text or test with the bundled procedural sword cleave:
const bvhText = sampleSwordCleaveBvh({ frames: 48, frameTime: 1 / 30 });
const tracks = bvhToTracks(bvhText, {
  startAt: 0,
  timeScale: 1,
  flipZ: true,        // true for standard BVH facing +Z -> Blockyland facing -Z
  includeRoot: false, // true to also emit hip x/y/z tracks scaled by rootScale (default 0.056)
});

// Inside frame loop at film time t:
const pose = sampleBvhPose(tracks, t);
poseFigure(knight, {
  ...pose,
  x: 2.0, y: 3.0, z: 0.0, yaw: Math.PI - 0.3,
  autoShrug: true,             // automatic clavicle lift on overhead strikes
  wristR: [-1.85, 0.2, -0.3],  // optionally override blade snap for impact frames
});
```

### Joint aliases & custom skeletons

`cineBvh.js` recognizes common Mixamo (`mixamorig:RightArm`, etc.), CMU/SFU, and Blender Rigify joint names case-insensitively (`hips`, `chest`/`Spine2`/`UpperChest`, `head`, `armL`/`RightArm`, `foreL`/`ForeArm`, `handL`/`Hand`, `shoulderL`/`Clavicle`, `legL`/`UpLeg`, `shinL`/`Leg`). To override any mapping for a custom skeleton, pass `map: { armR: 'CustomUpperArm_R', ... }` to `bvhToPoseKeys` or `bvhToTracks`.

### Converting BVH directly into `cineTracks.js` edits

Because `bvhToTracks(bvhText)` returns `{ tracks, keys, duration }` with standard `[t, value, 'linear']` keyframes matching `cineTracks.js`, you can serialize `tracks` straight into an edit JSON or evaluate them alongside camera/prop tracks via `trackPose`.

---

## 4. Animated Blockbench / glTF 2.0 Props + IK Coupling (`cineGltfProp.js`)

For multi-part mechanical props or external animated characters/creatures authored in Blockbench or Blender (`.gltf` / `.glb`), `loadGltfProp` enforces deterministic frame evaluation so interactive playback, comic panels, and `--export` renders produce identical geometry at timestamp `t`:

```js
import { loadGltfProp, createSampleAnimatedGltf } from './cineGltfProp.js';
import { EXPRESSIONS } from './claudeFace.js';
import { poseFigure, gazeForTarget } from './ironFigure.js';

const prop = await loadGltfProp(scene, createSampleAnimatedGltf(), {
  position: [-0.35, 3.0, -0.35],
  rotation: [0, 0, 0],
  scale: 1.18,
  pixelated: true, // forces NearestFilter on embedded textures for crisp voxel texels
  clip: 0,         // clip index or clip name string
  loop: true,
  speed: 1,
});

const leverGrip = prop.findBone('LeverGrip');
const launchArm = prop.findBone('LaunchArm');

// Per frame at time t:
prop.update(t); // scrubs via action.time = localT; mixer.update(0) and refreshes matrixWorld

poseFigure(engineer, {
  x: 1.24, y: 3.0, z: 0.34, yaw: 1.15, // stand clear of prop collision base!
  crouch: Math.max(0, -Math.sin((t / 1.5) * Math.PI * 2) * 0.14),
  legL: -0.20, legR: 0.26, kneeL: 0.22, kneeR: 0.34,
  ikR: leverGrip,
  wristR: [-0.45, 0, 0.2],
  shrugR: 0.14,
});
const [gx, gy] = gazeForTarget(engineer, launchArm);
engineer.face?.set({ ...EXPRESSIONS.strain, gazeX: gx, gazeY: gy });
```

### Authoring tips for glTF + IK props
- **Add empty grip locator bones** (e.g. `LeverGrip`, `HandleL`, `PommelSocket`) in Blockbench/Blender as children of moving bones so `prop.findBone('LeverGrip')` gives `poseFigure` an exact world attachment point without hardcoding kinematics.
- **Update props before actors:** Always call `prop.update(t)` before calling `poseFigure(..., { ikR: prop.findBone(...) })` so world matrices reflect the prop's pose at time `t`.
- **Keep actor feet clear of prop bases:** Measure the scaled prop bounding box (`position +/- halfExtent * scale`) and stand the operator outside it so legs and capes never intersect solid wood/stone carriages.

---

## 5. Checks Before Rendering

- **Motion, solids, bodies, and shots:** Any film using `ironFigure`, `cineBvh`, or `cineGltfProp` must still pass `check-film-motion.mjs`, `check-film-solids.mjs`, `check-film-bodies.mjs`, and `check-film-shots.mjs` (remember `poseFigure` writes `fig.userData.gait = q` for `check-film-motion`).
- **Unit tests:** Changes to the rig modules are covered by the `render` test group:
  ```powershell
  node --test tests/cineRigUpgrades.test.js tests/ironFigure.test.js tests/cineRig.test.js tests/cineTracks.test.js
  ```
