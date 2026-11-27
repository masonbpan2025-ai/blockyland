// Interactive visual showcase for the three Blockyland rig & animation upgrades:
//   1. ?mode=compare : Rigid old sword hold vs. upgraded wrist/clavicle/waist/knee/gaze rig
//   2. ?mode=bvh     : 4-frame BVH Sword Cleave motion sequence retargeted onto ironFigure knights
//   3. ?mode=gltf    : Animated glTF 2.0 Siege Ballista coupled to an engineer via two-bone ikR
import * as T from 'three';
import { BLOCKS as B } from '../blocks.js';
import { createStage, meshWorld, addSkyAndHorizon, applyLook } from './claudeStage.js';
import { EXPRESSIONS } from './claudeFace.js';
import { poseFigure, gazeForTarget, part } from './ironFigure.js';
import { haldor, princeIlian, sword } from './brokenCastEp2.js';
import { parseBvh, bvhToTracks, sampleSwordCleaveBvh, sampleBvhPose } from './cineBvh.js';
import { loadGltfProp, createSampleAnimatedGltf } from './cineGltfProp.js';

const G0 = 3;

const SHOWCASE_LOOK = {
  focus: [0, G0 + 1.1, 0],
  sun: [0.68, 0.72, 0.55],
  sunColor: 0xfff1d4,
  sunI: 3.15,
  hemiSky: 0xdcecff,
  hemiGround: 0x73694e,
  hemiI: 1.85,
  top: 0x6ba5d8,
  horizon: 0xddecf2,
  glow: 0xfff3cf,
  fog: 0xd3e2e8,
  hills: 0x7d97b0,
  exposure: 1.05,
};

function makeSign(text, bg = '#1c2432', border = '#d8aa38', fg = '#f8f5ec', w = 2.6, h = 0.46) {
  const c = document.createElement('canvas');
  c.width = 820; c.height = Math.round(820 * (h / w));
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = border;
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, c.width - 10, c.height - 10);
  ctx.fillStyle = fg;
  ctx.font = 'bold 26px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, c.width / 2, c.height / 2);
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  return new T.Mesh(
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({ map: tex, side: T.DoubleSide }),
  );
}

async function boot() {
  const query = new URLSearchParams(globalThis.location?.search ?? '');
  let mode = query.get('mode') || 'compare';
  let tCurrent = query.has('t') ? Number(query.get('t')) : (mode === 'gltf' ? 0.90 : 0.56);
  let playing = query.has('play') ? query.get('play') !== '0' : false;

  const stage = await createStage({ seed: 2026, chunks: 1 });
  const { renderer, scene, camera, put, fill } = stage;

  // Build crisp Blockyland stone & grass courtyard at y = G0 (3.0)
  for (let x = -12; x <= 12; x++) {
    for (let z = -9; z <= 7; z++) {
      put(x, G0 - 2, z, B.DIRT);
      const checker = (x + z) % 2 === 0;
      const inYard = x >= -8 && x <= 8 && z >= -6 && z <= 4;
      const mat = inYard
        ? ((Math.abs(x) === 8 || Math.abs(z) === 6 || z === 4) ? B.STONE_BRICKS : (checker ? (B.SMOOTH_STONE ?? B.STONE_BRICKS) : B.COBBLESTONE))
        : B.GRASS_BLOCK;
      put(x, G0 - 1, z, mat);
      fill(x, G0, z, x, G0 + 9, z, B.AIR);
    }
  }
  // Low battlements & lantern pillars along back wall (z = -6)
  for (let x = -8; x <= 8; x++) {
    const h = (Math.abs(x) % 3 === 0) ? 3 : 2;
    fill(x, G0, -6, x, G0 + h - 1, -6, B.STONE_BRICKS);
    if (Math.abs(x) % 4 === 0) {
      fill(x, G0, -6, x, G0 + 3, -6, B.OAK_LOG);
      put(x, G0 + 4, -6, B.LANTERN);
    }
  }

  meshWorld(stage, { surfaces: true });
  Object.assign(stage, addSkyAndHorizon(stage, [
    [0, -135, 0, 1, 14, 0x8eaac4, 1],
    [-135, 0, 1, 0, 14, 0x8eaac4, 2],
  ]));
  applyLook(stage, SHOWCASE_LOOK);

  const mount = document.getElementById('stage');
  mount.innerHTML = '';
  mount.appendChild(renderer.domElement);

  const bvhText = sampleSwordCleaveBvh({ frames: 48, frameTime: 1 / 30 });
  const cleaveClip = parseBvh(bvhText);
  const cleaveTracks = bvhToTracks(bvhText);

  // ---------------------------------------------------------------- Mode 1: Compare (Rigid vs Upgraded)
  const compareGroup = new T.Group();
  scene.add(compareGroup);

  const rigidKnight = haldor();
  rigidKnight.props.sword.visible = true;
  compareGroup.add(rigidKnight);

  const upgradedKnight = haldor();
  upgradedKnight.props.sword.visible = true;
  compareGroup.add(upgradedKnight);

  const targetPost = new T.Group();
  targetPost.position.set(0.0, G0, 2.25);
  part(targetPost, [0.16, 1.42, 0.16], [0, 0.71, 0], '#5a3a22');
  part(targetPost, [0.56, 0.12, 0.56], [0, 0.06, 0], '#4a4e56');
  const orb = new T.Mesh(
    new T.OctahedronGeometry(0.22, 0),
    new T.MeshStandardMaterial({ color: 0xffd24a, emissive: 0xff8c1a, emissiveIntensity: 0.75, metalness: 0.4, roughness: 0.25 }),
  );
  orb.position.set(0, 1.58, 0);
  orb.castShadow = true;
  targetPost.add(orb);
  compareGroup.add(targetPost);

  const padLeft = new T.Mesh(new T.BoxGeometry(1.5, 0.05, 1.5), new T.MeshLambertMaterial({ color: 0x9e3434 }));
  padLeft.position.set(-1.55, G0 + 0.025, 0);
  padLeft.receiveShadow = true;
  const padRight = new T.Mesh(new T.BoxGeometry(1.5, 0.05, 1.5), new T.MeshLambertMaterial({ color: 0x2d8a56 }));
  padRight.position.set(1.55, G0 + 0.025, 0);
  padRight.receiveShadow = true;
  compareGroup.add(padLeft, padRight);

  const signRigid = makeSign('OLD RIG: Rigid Wrist · Frozen Shoulders · Fixed Gaze', '#38191c', '#d85c5c', '#ffdada', 2.95, 0.44);
  signRigid.position.set(-1.65, G0 + 2.92, -0.35);
  const signUp = makeSign('UPGRADED: Wrist Snap · Shrug · BVH · Target Gaze', '#143322', '#44d07e', '#dcffea', 2.95, 0.44);
  signUp.position.set(1.65, G0 + 2.92, -0.35);
  const signTarget = makeSign('Eye Gaze Target', '#332712', '#f2b838', '#fff4cc', 1.4, 0.34);
  signTarget.position.set(0.0, G0 + 2.04, 2.25);
  compareGroup.add(signRigid, signUp, signTarget);

  // ---------------------------------------------------------------- Mode 2: 4-Frame BVH Strip
  const bvhGroup = new T.Group();
  scene.add(bvhGroup);
  const stripTimes = [0.06, 0.36, 0.56, 1.02];
  const stripLabels = ['t=0.06s · Ready Guard', 't=0.36s · Coiled Wind-up', 't=0.56s · Wrist Cleave', 't=1.02s · Follow-Through'];
  const stripKnights = stripTimes.map((ts, i) => {
    const k = (i % 2 === 0 ? haldor() : princeIlian());
    if (!k.props.sword) k.props.sword = sword(k.handR, '#e4e8f0', 0.95, '#e8bd38');
    k.props.sword.visible = true;
    const x = -3.6 + i * 2.4;
    bvhGroup.add(k);
    const badge = makeSign(stripLabels[i], '#182438', '#68a6ff', '#eaf2ff', 2.05, 0.40);
    badge.position.set(x, G0 + 2.52, -0.2);
    bvhGroup.add(badge);
    const pad = new T.Mesh(new T.BoxGeometry(1.5, 0.05, 1.5), new T.MeshLambertMaterial({ color: 0x2f5388 }));
    pad.position.set(x, G0 + 0.025, 0);
    pad.receiveShadow = true;
    bvhGroup.add(pad);
    return { k, x, ts };
  });

  // ---------------------------------------------------------------- Mode 3: glTF Animated Siege Ballista + IK
  const gltfGroup = new T.Group();
  scene.add(gltfGroup);
  const ballistaData = createSampleAnimatedGltf();
  const ballistaProp = await loadGltfProp(gltfGroup, ballistaData, {
    position: [-0.35, G0, -0.35],
    scale: 1.18,
    loop: true,
    castShadow: true,
    receiveShadow: true,
  });
  const leverGrip = ballistaProp.findBone('LeverGrip');
  const launchArm = ballistaProp.findBone('LaunchArm');
  const gripMarker = new T.Mesh(
    new T.SphereGeometry(0.065, 12, 12),
    new T.MeshBasicMaterial({ color: 0x38ff90, wireframe: true }),
  );
  gltfGroup.add(gripMarker);

  const engineer = haldor();
  engineer.props.sword.visible = false;
  gltfGroup.add(engineer);

  const signGltf = makeSign('glTF 2.0 SiegeBallista + Deterministic Scrub + Two-Bone ikR', '#1a2736', '#e8b838', '#fff4d8', 3.4, 0.44);
  signGltf.position.set(0.35, G0 + 2.75, 0.55);
  signGltf.rotation.y = Math.PI + 0.52;
  gltfGroup.add(signGltf);

  const seekEl = document.getElementById('seek');
  const timeEl = document.getElementById('time');
  const hudEl = document.getElementById('hud');
  const playBtn = document.getElementById('play');
  const modeButtons = [...document.querySelectorAll('.modes button')];

  function applyScene(t) {
    tCurrent = t;
    seekEl.value = String(t);
    timeEl.textContent = `${t.toFixed(2)}s`;

    compareGroup.visible = mode === 'compare';
    bvhGroup.visible = mode === 'bvh';
    gltfGroup.visible = mode === 'gltf';
    modeButtons.forEach(b => b.classList.toggle('active', b.dataset.mode === mode));

    if (mode === 'compare') {
      // Old rig: stiff forward-and-right angle with wristR = 0 (blade stuck upright along forearm)
      poseFigure(rigidKnight, {
        x: -1.65, y: G0, z: 0, yaw: Math.PI - 0.14,
        armR: 0.72, elbowR: 0.35, armL: 0.18, elbowL: 0.25,
        wristR: 0, shrugR: 0, twist: 0, crouch: 0,
      });
      rigidKnight.face?.set({ ...EXPRESSIONS.neutral, gazeX: 0, gazeY: 0 });

      // Upgraded rig: dynamic twisted strike + snapped wristR pointing blade forward/out + shrug + eye gaze
      const bvhPose = sampleBvhPose(cleaveTracks, t);
      poseFigure(upgradedKnight, {
        ...bvhPose,
        x: 1.65, y: G0, z: 0, yaw: Math.PI - 0.36,
        armR: 0.92, elbowR: 0.48,
        wristR: [-2.05, 0.20, -0.48],
        wristL: [-0.25, 0.10, 0],
        shrugR: 0.25,
        shrugL: -0.06,
        twist: 0.32,
        lean: 0.14,
        legL: -0.35, legR: 0.42, kneeL: 0.28, kneeR: 0.48,
      });
      const targetWorld = targetPost.position.clone().setY(G0 + 1.58);
      const [gx, gy] = gazeForTarget(upgradedKnight, targetWorld);
      upgradedKnight.face?.set({ ...EXPRESSIONS.fierce, gazeX: gx, gazeY: gy });

      camera.fov = 36;
      camera.updateProjectionMatrix();
      camera.position.set(0.0, G0 + 2.25, 7.65);
      camera.lookAt(0.0, G0 + 1.35, 0.15);

      hudEl.textContent = `wristR=[-2.05,0.20,-0.48] shrugR=0.25 gaze=[${gx.toFixed(2)},${gy.toFixed(2)}]`;
    } else if (mode === 'bvh') {
      const wristAngles = [
        [-1.35, 0.05, -0.10],
        [-1.65, 0.15, -0.25],
        [-2.25, 0.25, -0.35],
        [-1.85, -0.10, 0.10],
      ];
      stripKnights.forEach((item, i) => {
        const pose = sampleBvhPose(cleaveTracks, item.ts);
        poseFigure(item.k, {
          ...pose,
          x: item.x, y: G0, z: 0, yaw: Math.PI - 0.34,
          wristR: wristAngles[i],
          autoShrug: true,
        });
        const expr = item.ts > 0.3 && item.ts < 0.75 ? EXPRESSIONS.fierce : EXPRESSIONS.determined;
        item.k.face?.set(expr);
      });
      camera.fov = 34;
      camera.updateProjectionMatrix();
      camera.position.set(0.0, G0 + 2.5, 11.6);
      camera.lookAt(0.0, G0 + 1.25, 0.0);
      hudEl.textContent = `BVH clip ${cleaveTracks.duration.toFixed(2)}s · ${cleaveClip.frames.length} frames @ ${Math.round(1 / cleaveClip.frameTime)}fps`;
    } else if (mode === 'gltf') {
      ballistaProp.update(t);
      const gripWorld = new T.Vector3();
      leverGrip.getWorldPosition(gripWorld);
      gripMarker.position.copy(gripWorld);

      const armWorld = new T.Vector3();
      launchArm.getWorldPosition(armWorld);

      const pullCrouch = Math.max(0, -Math.sin((t / 1.5) * Math.PI * 2) * 0.14);
      // Engineer stands cleanly outside ballista platform (x > 0.95) facing -X/-Z toward the LaunchArm & front-left camera
      poseFigure(engineer, {
        x: 1.24, y: G0, z: 0.34, yaw: 1.15,
        crouch: pullCrouch,
        legL: -0.20, legR: 0.26, kneeL: 0.22, kneeR: 0.34,
        twist: 0.15,
        armL: 0.45, elbowL: 0.72,
        shrugR: 0.14,
        ikR: leverGrip,
        wristR: [-0.45, 0, 0.2],
      });
      const [gx, gy] = gazeForTarget(engineer, armWorld);
      engineer.face?.set({ ...EXPRESSIONS.strain, gazeX: gx, gazeY: gy });

      const handPos = new T.Vector3();
      engineer.handR.getWorldPosition(handPos);
      const ikErrMm = handPos.distanceTo(gripWorld) * 1000;

      camera.fov = 38;
      camera.updateProjectionMatrix();
      camera.position.set(-2.35, G0 + 2.55, -3.55);
      camera.lookAt(0.35, G0 + 1.15, 0.05);
      hudEl.textContent = `t=${t.toFixed(2)}s · IK error: ${ikErrMm.toFixed(1)} mm · Arm rotX=${launchArm.rotation.x.toFixed(2)} rad`;
    }

    renderer.render(scene, camera);
  }

  for (const btn of modeButtons) {
    btn.addEventListener('click', () => {
      mode = btn.dataset.mode;
      if (mode === 'gltf') tCurrent = 0.90;
      else if (mode === 'compare') tCurrent = 0.56;
      applyScene(tCurrent);
    });
  }
  seekEl.addEventListener('input', () => {
    playing = false;
    playBtn.textContent = 'Play';
    applyScene(Number(seekEl.value));
  });
  playBtn.textContent = playing ? 'Pause' : 'Play';
  playBtn.addEventListener('click', () => {
    playing = !playing;
    playBtn.textContent = playing ? 'Pause' : 'Play';
  });

  applyScene(tCurrent);

  globalThis.showcase = {
    ready: true,
    setMode(m, t) {
      mode = m;
      if (typeof t === 'number') tCurrent = t;
      applyScene(tCurrent);
      return hudEl.textContent;
    },
    renderAt(t) {
      playing = false;
      applyScene(t);
      return hudEl.textContent;
    },
  };

  let last = performance.now();
  function tick(now) {
    const dt = (now - last) / 1000;
    last = now;
    if (playing) {
      applyScene((tCurrent + dt) % 1.5);
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

boot().catch(err => {
  console.error(err);
  globalThis.__showcaseError = err.stack || String(err);
  const el = document.getElementById('stage');
  if (el) el.innerHTML = `<pre style="color:#ff8080;padding:16px">${err.stack || err}</pre>`;
});
