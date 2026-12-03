// Reusable Blocky Studio Logo animation (film/guides/BLOCK_STUDIO_LOGO.md, reference: film/guides/blocky_studio_logo.gif).
// Builds a dark film-studio soundstage with overhead trusses and volumetric spotlights, a villager cameraman at a
// twin-reel dolly camera, a propagating redstone circuit on a deepslate-tile floor, a furnace + clapperboard rig,
// and a floating Minecraft block cluster that transforms into a glowing golden-spired castle.
import * as T from 'three';
import { BLOCKS as B } from '../blocks.js';
import { createBoxWithUV } from '../mobs.js';
import { blockTex, rand } from './claudeStage.js';
import { clamp, ease, lerp } from './claudeActors.js';
import { createEpicSound } from './epicSound.js';

const BASE = import.meta.env?.BASE_URL ?? '/';
const smooth = (a, b, x) => ease(clamp((x - a) / Math.max(1e-5, b - a)));
const easeOutBack = x => { const c = 1.25, t = clamp(x) - 1; return 1 + (c + 1) * t * t * t + c * t * t; };

/** Build a soft Fresnel-feathered volumetric spotlight cone material (no hard triangle edges). */
function makeBeamMaterial(opacity = 0.24) {
  return new T.ShaderMaterial({
    uniforms: {
      uColor: { value: new T.Color(0xffd28c) },
      uOpacity: { value: opacity },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormalV;
      varying vec3 vViewPos;
      void main() {
        vUv = uv;
        vNormalV = normalize(normalMatrix * normal);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mv.xyz;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uOpacity;
      varying vec2 vUv;
      varying vec3 vNormalV;
      varying vec3 vViewPos;
      void main() {
        // vUv.y = 1 at lamp tip, 0 at wide base
        float along = smoothstep(0.0, 0.72, vUv.y) * smoothstep(1.0, 0.90, vUv.y);
        float edge = pow(abs(dot(normalize(vNormalV), normalize(vViewPos))), 1.75);
        float a = along * edge * uOpacity;
        gl_FragColor = vec4(uColor, a);
      }
    `,
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    side: T.DoubleSide,
  });
}

/** Build a diagonal black-and-white clapperboard stripe texture. */
function makeStripeTexture() {
  const c = document.createElement('canvas'); c.width = 128; c.height = 32;
  const g = c.getContext('2d');
  g.fillStyle = '#1b1b1e'; g.fillRect(0, 0, 128, 32);
  g.fillStyle = '#e8e4da';
  for (let x = -32; x < 160; x += 26) {
    g.beginPath(); g.moveTo(x, 32); g.lineTo(x + 12, 32); g.lineTo(x + 26, 0); g.lineTo(x + 14, 0); g.closePath(); g.fill();
  }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
}

/** Build the dark clapperboard slate texture with a hollow glowing pixel-art play triangle outline. */
function makeSlateTexture() {
  const c = document.createElement('canvas'); c.width = 128; c.height = 96;
  const g = c.getContext('2d');
  // Black outer clapperboard frame
  g.fillStyle = '#111214'; g.fillRect(0, 0, 128, 96);
  // Dark slate screen interior
  g.fillStyle = '#25211e'; g.fillRect(14, 8, 100, 66);
  // Filmstrip sprocket notches on left & right borders
  g.fillStyle = '#1b1d20';
  for (let y = 10; y <= 66; y += 11) {
    g.fillRect(4, y, 6, 6);
    g.fillRect(118, y, 6, 6);
  }
  // White bottom clapper divider lines
  g.fillStyle = '#cfc9be';
  g.fillRect(10, 77, 108, 3);
  g.fillRect(42, 80, 3, 14);
  // Hollow glowing pixel-art play triangle (▷)
  const px = 4;
  const ox = 46, oy = 18;
  const rows = [
    '1100000000',
    '1011000000',
    '1000110000',
    '1000001100',
    '1000000011',
    '1000000011',
    '1000001100',
    '1000110000',
    '1011000000',
    '1100000000',
  ];
  g.shadowColor = '#ffaa28'; g.shadowBlur = 10;
  for (let r = 0; r < rows.length; r++) {
    for (let col = 0; col < rows[r].length; col++) {
      if (rows[r][col] === '1') {
        g.fillStyle = (r === 4 || r === 5 || col === 0) ? '#ffe89c' : '#ffba42';
        g.fillRect(ox + col * px, oy + r * px, px, px);
      }
    }
  }
  const t = new T.CanvasTexture(c);
  t.magFilter = t.minFilter = T.NearestFilter; t.colorSpace = T.SRGBColorSpace;
  return t;
}

/** Populate the studio's deepslate-tile voxel floor in the stage world before meshWorld(). */
export function buildStudioFloor(stage, { gy = 3, radius = 18 } = {}) {
  const { put } = stage;
  for (let x = -radius; x <= radius; x++) {
    for (let z = -radius; z <= radius; z++) {
      for (let y = 0; y < gy - 1; y++) put(x, y, z, B.DEEPSLATE);
      const tile = ((x + z) & 1) === 0 ? B.DEEPSLATE_TILES : B.DEEPSLATE_BRICKS;
      put(x, gy - 1, z, tile);
    }
  }
}

/** Create a dark metal studio truss beam between two 3D points. */
function addTruss(parent, a, b, size, mat) {
  const p0 = new T.Vector3(...a), p1 = new T.Vector3(...b);
  const dir = p1.clone().sub(p0), len = dir.length();
  const g = new T.Group();
  g.position.copy(p0).lerp(p1, 0.5);
  g.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir.clone().normalize());
  const r = size * 0.5, barGeo = new T.BoxGeometry(0.055, len, 0.055);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const m = new T.Mesh(barGeo, mat); m.position.set(sx * r, 0, sz * r); g.add(m);
  }
  const steps = Math.max(2, Math.floor(len / (size * 1.15)));
  const rungGeo = new T.BoxGeometry(size, 0.04, 0.04);
  const rungZGeo = new T.BoxGeometry(0.04, 0.04, size);
  const diagLen = Math.hypot(size, len / steps);
  const diagGeo = new T.BoxGeometry(0.032, diagLen, 0.032);
  const diagAng = Math.atan2(size, len / steps);
  for (let i = 0; i <= steps; i++) {
    const y = -len / 2 + (i / steps) * len;
    for (const s of [-1, 1]) {
      const rx = new T.Mesh(rungGeo, mat); rx.position.set(0, y, s * r); g.add(rx);
      const rz = new T.Mesh(rungZGeo, mat); rz.position.set(s * r, y, 0); g.add(rz);
    }
    if (i < steps) {
      const ym = y + len / (steps * 2), sign = (i & 1) ? 1 : -1;
      for (const s of [-1, 1]) {
        const d = new T.Mesh(diagGeo, mat); d.position.set(0, ym, s * r); d.rotation.z = sign * diagAng; g.add(d);
      }
    }
  }
  parent.add(g);
  return g;
}

/** Add a studio spotlight fixture aimed at target, with an additive volumetric cone. */
function addSpotlight(parent, at, target, { beamTex, metalMat, bulbMat, coneLen = 11, coneRad = 2.6, opacity = 0.24, stand = false, gy = 3 } = {}) {
  const p = new T.Vector3(...at), tgt = new T.Vector3(...target);
  const dir = tgt.clone().sub(p).normalize();
  const fixture = new T.Group(); fixture.position.copy(p);
  fixture.lookAt(tgt);
  // Lamp body & barn doors
  const body = new T.Mesh(new T.BoxGeometry(0.54, 0.50, 0.68), metalMat);
  body.castShadow = true; fixture.add(body);
  const bulb = new T.Mesh(new T.CircleGeometry(0.23, 16), bulbMat);
  bulb.position.z = 0.35; fixture.add(bulb);
  for (const [dx, dy, rx, ry, w, h] of [
    [0, 0.28, -0.55, 0, 0.56, 0.24], [0, -0.28, 0.55, 0, 0.56, 0.24],
    [0.29, 0, 0, 0.55, 0.24, 0.50], [-0.29, 0, 0, -0.55, 0.24, 0.50],
  ]) {
    const flap = new T.Mesh(new T.BoxGeometry(w, h, 0.03), metalMat);
    flap.position.set(dx, dy, 0.44); flap.rotation.set(rx, ry, 0); fixture.add(flap);
  }
  // Volumetric beam cone extending along +Z with soft Fresnel edges
  const coneGeo = new T.ConeGeometry(coneRad, coneLen, 28, 1, true);
  coneGeo.translate(0, -coneLen * 0.5, 0);
  coneGeo.rotateX(-Math.PI / 2);
  const coneMat = makeBeamMaterial(opacity);
  const cone = new T.Mesh(coneGeo, coneMat);
  cone.position.z = 0.32;
  fixture.add(cone);
  parent.add(fixture);

  if (stand) {
    const h = p.y - gy;
    const pole = new T.Mesh(new T.CylinderGeometry(0.04, 0.05, h, 8), metalMat);
    pole.position.set(p.x, gy + h * 0.5, p.z); parent.add(pole);
    for (let i = 0; i < 3; i++) {
      const ang = (i / 3) * Math.PI * 2 + 0.4;
      const leg = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 1.35, 6), metalMat);
      leg.position.set(p.x + Math.cos(ang) * 0.42, gy + 0.55, p.z + Math.sin(ang) * 0.42);
      leg.rotation.set(Math.sin(ang) * 0.58, 0, -Math.cos(ang) * 0.58);
      parent.add(leg);
    }
  }
  return { fixture, cone, coneMat, dir };
}

/** Build the game's Villager using createBoxWithUV + assets/entity/villager.png, posed behind the movie camera. */
async function buildVillagerCameraman(parent, metalMat, woodMat) {
  const loader = new T.TextureLoader();
  const vTex = await loader.loadAsync(`${BASE}assets/entity/villager.png`);
  vTex.magFilter = vTex.minFilter = T.NearestFilter; vTex.generateMipmaps = false; vTex.colorSpace = T.SRGBColorSpace;
  const mat = new T.MeshStandardMaterial({ map: vTex, roughness: 0.85, metalness: 0.04, transparent: true, alphaTest: 0.1 });

  const g = new T.Group(); g.name = 'villagerCameraman';
  // Head (8x10x8) + Nose (2x4x2) matching src/mobs.js spawnVillager
  const headPivot = new T.Group(); headPivot.position.set(0, 1.35, 0);
  const head = new T.Mesh(createBoxWithUV(0.5, 0.625, 0.5, 0, 0, 64, 64, 8, 10, 8), mat);
  headPivot.add(head);
  const nose = new T.Mesh(createBoxWithUV(0.125, 0.25, 0.125, 24, 0, 64, 64, 2, 4, 2), mat);
  nose.position.set(0, -0.15, 0.31); headPivot.add(nose);
  // Flat studio newsboy/director cap matching the GIF villager
  const capMat = new T.MeshStandardMaterial({ color: 0x6a492e, roughness: 0.9 });
  const capTop = new T.Mesh(new T.BoxGeometry(0.56, 0.14, 0.56), capMat); capTop.position.set(0, 0.33, 0); headPivot.add(capTop);
  const capBrim = new T.Mesh(new T.BoxGeometry(0.56, 0.05, 0.18), capMat); capBrim.position.set(0, 0.27, 0.33); headPivot.add(capBrim);
  g.add(headPivot);

  // Torso / Robe (8x12x6)
  const torso = new T.Mesh(createBoxWithUV(0.5, 0.78, 0.375, 16, 20, 64, 64, 8, 12, 6), mat);
  torso.position.y = 0.76; g.add(torso);

  // Lower robe / legs (4x12x4)
  const legGeo = createBoxWithUV(0.24, 0.45, 0.24, 0, 22, 64, 64, 4, 12, 4);
  const legL = new T.Mesh(legGeo, mat); legL.position.set(-0.13, 0.225, 0); g.add(legL);
  const legR = new T.Mesh(legGeo, mat); legR.position.set(0.13, 0.225, 0); g.add(legR);

  // Arms extended forward onto the camera crank & grips (textured with villager sleeve UVs)
  const armGeo = createBoxWithUV(0.22, 0.58, 0.22, 44, 22, 64, 64, 4, 8, 4);
  const armL = new T.Group(); armL.position.set(-0.34, 1.06, 0.05);
  const armLMesh = new T.Mesh(armGeo, mat); armLMesh.position.set(0, -0.22, 0); armL.add(armLMesh);
  armL.rotation.set(-1.12, 0, -0.18); g.add(armL);

  const armR = new T.Group(); armR.position.set(0.34, 1.06, 0.05);
  const armRMesh = new T.Mesh(armGeo, mat); armRMesh.position.set(0, -0.22, 0); armR.add(armRMesh);
  armR.rotation.set(-1.18, 0, 0.18); g.add(armR);

  g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  parent.add(g);
  return { root: g, head: headPivot, armL, armR };
}

/** Build the vintage twin-reel movie camera on a 4-wheeled dolly cart and wooden-sleeper rails. */
function buildCameraDolly(parent, metalMat, darkSteelMat, woodMat, brassMat) {
  const rig = new T.Group(); rig.name = 'cameraDollyRig';

  // Rails & sleepers along local +Z (camera points toward +Z)
  for (let z = -2.4; z <= 2.45; z += 0.55) {
    const sleeper = new T.Mesh(new T.BoxGeometry(1.55, 0.08, 0.16), woodMat);
    sleeper.position.set(0, 0.04, z); sleeper.receiveShadow = true; rig.add(sleeper);
  }
  for (const sx of [-0.56, 0.56]) {
    const rail = new T.Mesh(new T.BoxGeometry(0.08, 0.09, 5.2), darkSteelMat);
    rail.position.set(sx, 0.11, 0); rail.castShadow = rail.receiveShadow = true; rig.add(rail);
  }

  // Dolly cart
  const dolly = new T.Group(); dolly.position.set(0, 0.15, 0.55);
  const deck = new T.Mesh(new T.BoxGeometry(1.36, 0.12, 1.72), metalMat);
  deck.position.y = 0.28; deck.castShadow = deck.receiveShadow = true; dolly.add(deck);
  const wheelGeo = new T.CylinderGeometry(0.20, 0.20, 0.12, 16); wheelGeo.rotateZ(Math.PI / 2);
  const hubGeo = new T.CylinderGeometry(0.07, 0.07, 0.14, 10); hubGeo.rotateZ(Math.PI / 2);
  const wheels = [];
  for (const [wx, wz] of [[-0.56, -0.58], [0.56, -0.58], [-0.56, 0.58], [0.56, 0.58]]) {
    const wg = new T.Group(); wg.position.set(wx, 0.19, wz);
    const w = new T.Mesh(wheelGeo, darkSteelMat); w.castShadow = true; wg.add(w);
    wg.add(new T.Mesh(hubGeo, brassMat));
    dolly.add(wg); wheels.push(wg);
  }

  // Camera pedestal + head
  const pedBase = new T.Mesh(new T.BoxGeometry(0.55, 0.18, 0.55), darkSteelMat); pedBase.position.y = 0.43; dolly.add(pedBase);
  const pedCol = new T.Mesh(new T.CylinderGeometry(0.14, 0.18, 0.62, 12), metalMat); pedCol.position.y = 0.80; dolly.add(pedCol);
  const head = new T.Group(); head.position.set(0, 1.32, 0.02);
  const body = new T.Mesh(new T.BoxGeometry(0.56, 0.52, 0.86), darkSteelMat); body.castShadow = true; head.add(body);
  // Side detail plate & brass fittings
  const plate = new T.Mesh(new T.BoxGeometry(0.60, 0.34, 0.52), metalMat); head.add(plate);
  const crank = new T.Group(); crank.position.set(0.32, -0.02, -0.10);
  const crankArm = new T.Mesh(new T.BoxGeometry(0.06, 0.24, 0.05), brassMat); crankArm.position.y = 0.10; crank.add(crankArm);
  const crankKnob = new T.Mesh(new T.BoxGeometry(0.10, 0.06, 0.06), woodMat); crankKnob.position.set(0.05, 0.21, 0); crank.add(crankKnob);
  head.add(crank);
  // Lens barrel & matte box pointing +Z
  const lens = new T.Mesh(new T.CylinderGeometry(0.16, 0.19, 0.32, 16), darkSteelMat);
  lens.rotation.x = Math.PI / 2; lens.position.z = 0.56; head.add(lens);
  const matteBox = new T.Mesh(new T.BoxGeometry(0.42, 0.36, 0.22), darkSteelMat);
  matteBox.position.z = 0.78; head.add(matteBox);

  // Twin spoked circular film reels on top
  const makeReel = zOff => {
    const rg = new T.Group(); rg.position.set(0, 0.56, zOff);
    const rim = new T.Mesh(new T.TorusGeometry(0.28, 0.045, 8, 20), metalMat); rim.rotation.y = Math.PI / 2; rg.add(rim);
    const disc = new T.Mesh(new T.CylinderGeometry(0.26, 0.26, 0.07, 16), darkSteelMat); disc.rotation.z = Math.PI / 2; rg.add(disc);
    const hub = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, 0.11, 10), brassMat); hub.rotation.z = Math.PI / 2; rg.add(hub);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const hole = new T.Mesh(new T.CylinderGeometry(0.052, 0.052, 0.085, 8), new T.MeshBasicMaterial({ color: 0x0a0909 }));
      hole.rotation.z = Math.PI / 2; hole.position.set(0, Math.cos(a) * 0.15, Math.sin(a) * 0.15); rg.add(hole);
    }
    head.add(rg);
    return rg;
  };
  const reelBack = makeReel(-0.26), reelFront = makeReel(0.28);

  dolly.add(head);
  rig.add(dolly);
  parent.add(rig);
  return { rig, dolly, head, reelBack, reelFront, crank, wheels };
}

/** Build the pixelated glowing Minecraft redstone dust floor trail with corner splats, traveling energy surges, and redstone sparks. */
function buildRedstoneCircuit(parent, gy) {
  // Stepped floor circuit matching blocky_studio_logo.gif: starts behind/beside the left tracks,
  // loops across the front-center deepslate floor with bold 90-degree corners, and feeds into the stove.
  const pts = [
    [-5.6, 4.3], [-4.4, 4.3], [-4.4, 5.2], [-2.5, 5.2],
    [-1.8, 5.8], [-0.2, 5.8], [-0.2, 6.4], [1.2, 6.4],
    [1.2, 5.5], [0.1, 5.5], [0.1, 4.7], [1.5, 4.7],
    [1.5, 5.8], [2.4, 5.8], [2.4, 4.9], [2.85, 4.55],
  ];
  const segments = [];
  let totalLen = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, z0] = pts[i], [x1, z1] = pts[i + 1];
    const d = Math.hypot(x1 - x0, z1 - z0);
    segments.push({ x0, z0, x1, z1, d, start: totalLen });
    totalLen += d;
  }

  const tiles = [];
  const mainGeo = new T.BoxGeometry(0.14, 0.032, 0.14);
  const subGeo = new T.BoxGeometry(0.09, 0.036, 0.09);
  const speckGeo = new T.BoxGeometry(0.055, 0.04, 0.055);
  let idx = 0;

  const addNode = (x, z, p, isCorner) => {
    const mat = new T.MeshStandardMaterial({
      color: 0x420606,
      emissive: new T.Color(0xff1808),
      emissiveIntensity: 0.06,
      roughness: 0.45,
      metalness: 0.05,
    });
    // Irregular Minecraft redstone dust cluster (3-4 pixels along the wire, 6-pixel splat at corners)
    const count = isCorner ? 6 : 3;
    const spread = isCorner ? 0.34 : 0.22;
    for (let k = 0; k < count; k++) {
      const geo = k === 0 ? mainGeo : (k < 3 ? subGeo : speckGeo);
      const m = new T.Mesh(geo, mat);
      const ox = k === 0 ? (rand(idx, 1, 7) - 0.5) * 0.06 : (rand(idx * 7 + k, 2, 11) - 0.5) * spread;
      const oz = k === 0 ? (rand(idx, 3, 7) - 0.5) * 0.06 : (rand(idx * 7 + k, 4, 11) - 0.5) * spread;
      m.position.set(x + ox, gy + 0.018 + (k === 0 ? 0 : 0.003), z + oz);
      parent.add(m);
    }
    tiles.push({ mat, p, x, z, idx, isCorner });
    idx++;
  };

  for (let s = 0; s < segments.length; s++) {
    const seg = segments[s];
    const n = Math.max(2, Math.round(seg.d / 0.17));
    for (let j = 0; j < n; j++) {
      const f = j / n;
      const x = lerp(seg.x0, seg.x1, f), z = lerp(seg.z0, seg.z1, f);
      const p = (seg.start + f * seg.d) / totalLen;
      addNode(x, z, p, j === 0);
    }
  }
  addNode(pts[pts.length - 1][0], pts[pts.length - 1][1], 1.0, true);

  // Two moving crimson-orange point lights riding the traveling energy surges across the floor
  const pulseLightA = new T.PointLight(0xff2a0c, 0, 5.2, 1.9);
  const pulseLightB = new T.PointLight(0xff3c14, 0, 4.6, 2.0);
  parent.add(pulseLightA, pulseLightB);

  // Tiny sizzling redstone dust sparks popping gently off the energized line
  const rsSparkMat = new T.MeshBasicMaterial({ color: 0xff5a2a });
  const rsSparks = Array.from({ length: 18 }, (_, i) => {
    const m = new T.Mesh(new T.BoxGeometry(0.045, 0.045, 0.045), rsSparkMat);
    m.visible = false;
    parent.add(m);
    const tile = tiles[Math.floor((i / 18) * tiles.length)];
    return { mesh: m, tile, seed: i };
  });

  return { tiles, pulseLightA, pulseLightB, rsSparks, pts, totalLen };
}

/** Build the right-foreground domed stone-brick Stove/Forge + Anvil + Clapperboard with fire & clap sparkles. */
function buildFurnaceRig(parent, mats, gy) {
  const g = new T.Group(); g.name = 'furnaceClapperRig';
  // Stone-brick plinth
  const plinth = new T.Mesh(new T.BoxGeometry(2.75, 0.24, 2.25), mats.stoneBrick);
  plinth.position.set(0, 0.12, 0); plinth.castShadow = plinth.receiveShadow = true; g.add(plinth);

  // --- Stepped Domed Stone-Brick Stove / Hearth (left side of plinth) ---
  const stoveX = -0.62, stoveZ = -0.18;
  const addStoveBox = (sz, pos, mat = mats.stoneBrick) => {
    const m = new T.Mesh(new T.BoxGeometry(...sz), mat);
    m.position.set(stoveX + pos[0], pos[1], stoveZ + pos[2]);
    m.castShadow = m.receiveShadow = true;
    g.add(m);
    return m;
  };
  // Recessed firebox walls: left pier, right pier, back wall, stepped arched lintel & dome
  addStoveBox([0.36, 0.92, 1.18], [-0.48, 0.70, 0]);
  addStoveBox([0.36, 0.92, 1.18], [0.48, 0.70, 0]);
  addStoveBox([1.32, 0.96, 0.34], [0, 0.72, -0.44]);
  // Stepped arch over open firebox mouth
  addStoveBox([0.22, 0.22, 1.18], [-0.24, 1.04, 0]);
  addStoveBox([0.22, 0.22, 1.18], [0.24, 1.04, 0]);
  // Domed stepped roof layers
  addStoveBox([1.28, 0.24, 1.16], [0, 1.26, 0]);
  addStoveBox([1.06, 0.22, 0.98], [0, 1.48, -0.02], mats.crackedBrick);
  addStoveBox([0.82, 0.20, 0.78], [0, 1.68, -0.04]);
  // Square stone chimney + rim
  addStoveBox([0.52, 0.44, 0.52], [0, 1.96, -0.06]);
  addStoveBox([0.66, 0.14, 0.66], [0, 2.22, -0.06], mats.cobble);
  // Small stone curb in front of firebox
  addStoveBox([1.36, 0.12, 0.24], [0, 0.30, 0.62], mats.cobble);

  // Burning logs inside the firebox
  for (const [lx, ly, lz, ry, rz] of [
    [-0.12, 0.34, 0.14, 0.35, 0.12], [0.14, 0.34, 0.10, -0.45, -0.10], [0.0, 0.42, 0.02, 0.12, 0.22],
  ]) {
    const log = new T.Mesh(new T.BoxGeometry(0.42, 0.11, 0.11), mats.darkWood);
    log.position.set(stoveX + lx, ly, stoveZ + lz); log.rotation.set(0, ry, rz); g.add(log);
  }

  // Layered flickering fire tongues inside firebox + glowing chimney throat (rich fiery orange, no white glare)
  const fireMat = new T.MeshStandardMaterial({ color: 0xe85a10, emissive: new T.Color(0xff5a08), emissiveIntensity: 1.2, roughness: 0.45 });
  const flameCoreMat = new T.MeshStandardMaterial({ color: 0xffa828, emissive: new T.Color(0xff7e14), emissiveIntensity: 1.45, roughness: 0.4 });
  const flames = [
    { pos: [0, 0.56, 0.18], sz: [0.38, 0.46, 0.22], phase: 0 },
    { pos: [-0.16, 0.50, 0.24], sz: [0.24, 0.36, 0.18], phase: 1.7 },
    { pos: [0.16, 0.52, 0.22], sz: [0.24, 0.38, 0.18], phase: 3.1 },
    { pos: [0.02, 0.68, 0.26], sz: [0.22, 0.42, 0.16], phase: 4.5 },
  ].map(f => {
    const m = new T.Mesh(new T.BoxGeometry(...f.sz), f.phase === 0 ? flameCoreMat : fireMat);
    m.position.set(stoveX + f.pos[0], f.pos[1], stoveZ + f.pos[2]);
    g.add(m);
    return { mesh: m, baseY: f.pos[1], baseH: f.sz[1], phase: f.phase };
  });
  const chimneyGlow = new T.Mesh(new T.BoxGeometry(0.36, 0.08, 0.36), flameCoreMat);
  chimneyGlow.position.set(stoveX, 2.28, stoveZ - 0.06); g.add(chimneyGlow);

  // Classic blacksmith anvil with horn on front-right of plinth
  const anvilX = 0.58, anvilZ = 0.52;
  const anvilBase = new T.Mesh(new T.BoxGeometry(0.64, 0.16, 0.44), mats.anvil); anvilBase.position.set(anvilX, 0.32, anvilZ); g.add(anvilBase);
  const anvilNeck = new T.Mesh(new T.BoxGeometry(0.32, 0.22, 0.26), mats.anvil); anvilNeck.position.set(anvilX, 0.50, anvilZ); g.add(anvilNeck);
  const anvilTop = new T.Mesh(new T.BoxGeometry(0.76, 0.20, 0.42), mats.anvil); anvilTop.position.set(anvilX, 0.68, anvilZ); anvilTop.castShadow = true; g.add(anvilTop);
  const anvilHorn = new T.Mesh(new T.BoxGeometry(0.34, 0.13, 0.22), mats.anvil); anvilHorn.position.set(anvilX - 0.50, 0.70, anvilZ); g.add(anvilHorn);

  // --- Black Film-Slate Clapperboard with Glowing Pixel Play-Triangle ---
  const clapGroup = new T.Group(); clapGroup.position.set(0.66, 0.88, -0.34); clapGroup.rotation.y = -0.14;
  const slateTex = makeSlateTexture();
  const slateMat = new T.MeshStandardMaterial({
    map: slateTex, emissive: new T.Color(0xffb844), emissiveMap: slateTex, emissiveIntensity: 1.45, roughness: 0.65,
  });
  const slate = new T.Mesh(new T.BoxGeometry(1.18, 0.88, 0.12), slateMat);
  slate.castShadow = true; clapGroup.add(slate);
  const stripeMat = new T.MeshStandardMaterial({ map: makeStripeTexture(), roughness: 0.58 });
  const lowerBar = new T.Mesh(new T.BoxGeometry(1.20, 0.17, 0.14), stripeMat);
  lowerBar.position.set(0, 0.50, 0); clapGroup.add(lowerBar);
  // Hinged top clapstick (pivots at left corner x = -0.60)
  const clapPivot = new T.Group(); clapPivot.position.set(-0.60, 0.58, 0);
  const upperBar = new T.Mesh(new T.BoxGeometry(1.20, 0.17, 0.14), stripeMat);
  upperBar.position.set(0.60, 0.09, 0); clapPivot.add(upperBar);
  clapGroup.add(clapPivot);
  g.add(clapGroup);

  // --- Fire Sparkles from the Stove (mouth + chimney, matching Gemini_Generated_Gif_kz0tslkz0tslkz0t.gif) ---
  const sparkHotMat = new T.MeshBasicMaterial({ color: 0xffe888 });
  const sparkWarmMat = new T.MeshBasicMaterial({ color: 0xff9a24 });
  // Ambient square embers rising gently from chimney top
  const chimneySparks = Array.from({ length: 10 }, (_, i) => {
    const m = new T.Mesh(new T.BoxGeometry(0.075, 0.075, 0.075), (i & 1) ? sparkHotMat : sparkWarmMat);
    g.add(m);
    return { mesh: m, seed: i };
  });
  // Intense streak fire sparkles erupting upward from the stove firebox mouth & chimney
  const stoveSparks = Array.from({ length: 42 }, (_, i) => {
    const m = new T.Mesh(new T.BoxGeometry(0.042, 0.14, 0.042), (i % 3 === 0) ? sparkHotMat : sparkWarmMat);
    m.visible = false;
    g.add(m);
    return {
      mesh: m, seed: i,
      vx: (rand(i, 1, 51) - 0.45) * 1.15,
      vy: 1.55 + rand(i, 2, 51) * 1.95,
      vz: 0.25 + rand(i, 3, 51) * 0.75,
      period: 0.65 + rand(i, 4, 51) * 0.55,
      offset: rand(i, 5, 51),
    };
  });

  // --- Clapperboard Impact Fire Sparkles & Smoke Puff when the arm slams down ---
  const clapSparkMat = new T.MeshBasicMaterial({ color: 0xfff0a8 });
  const clapSparks = Array.from({ length: 34 }, (_, i) => {
    const m = new T.Mesh(new T.BoxGeometry(0.036, 0.15, 0.036), (i % 3 === 0) ? clapSparkMat : sparkWarmMat);
    m.visible = false;
    clapGroup.add(m);
    const ang = -0.95 + rand(i, 1, 67) * 3.6; // fans outward to the right, up, and down from right corner
    const spd = 1.15 + rand(i, 2, 67) * 2.15;
    return {
      mesh: m,
      vx: Math.cos(ang) * spd + 0.45,
      vy: Math.sin(ang) * spd + 0.65,
      vz: (rand(i, 3, 67) - 0.35) * 1.1,
      life: 0.45 + rand(i, 4, 67) * 0.45,
    };
  });
  // Smoke puffs at both chimney and clapperboard impact point
  const makeSmokeMesh = s => new T.Mesh(new T.BoxGeometry(s, s, s), new T.MeshLambertMaterial({ color: 0xd0c8be, transparent: true, opacity: 0 }));
  const smokes = Array.from({ length: 6 }, (_, i) => {
    const m = makeSmokeMesh(0.22 + (i % 3) * 0.08);
    g.add(m);
    return { mesh: m, seed: i };
  });
  const clapSmokes = Array.from({ length: 5 }, (_, i) => {
    const m = makeSmokeMesh(0.18 + (i % 3) * 0.07);
    clapGroup.add(m);
    return { mesh: m, seed: i };
  });

  const fireLight = new T.PointLight(0xff781c, 3.2, 10.0, 1.7);
  fireLight.position.set(stoveX + 0.15, 0.90, stoveZ + 0.95);
  g.add(fireLight);

  const clapFlash = new T.PointLight(0xffe088, 0, 5.5, 2.0);
  clapFlash.position.set(0.55, 0.56, 0.32);
  clapGroup.add(clapFlash);

  parent.add(g);
  return {
    root: g, clapPivot, fireMat, fireLight, clapFlash,
    flames, chimneySparks, stoveSparks, clapSparks, smokes, clapSmokes, stoveX, stoveZ,
  };
}

/** Build the Golden-Spired Blocky Castle in 5 animated tiers + floating transforming block cluster. */
function buildCastleAndCluster(parent, mats, gy) {
  const root = new T.Group(); root.name = 'blockyCastleStage';
  const tiers = [new T.Group(), new T.Group(), new T.Group(), new T.Group(), new T.Group()];
  tiers.forEach(t => root.add(t));

  const addBox = (tier, size, pos, mat, cast = true) => {
    const m = new T.Mesh(new T.BoxGeometry(...size), mat);
    m.position.set(...pos); m.castShadow = cast; m.receiveShadow = true;
    tiers[tier].add(m);
    return m;
  };
  const addCrenels = (tier, x0, x1, y, z, step = 0.56, mat = mats.stoneBrick) => {
    for (let x = x0; x <= x1 + 0.01; x += step) addBox(tier, [0.34, 0.34, 0.34], [x, y, z], mat);
  };
  const addSpire = (tier, cx, baseY, cz, baseW, height, steps = 5) => {
    for (let i = 0; i < steps; i++) {
      const f = i / steps;
      const w = lerp(baseW, 0.24, f);
      const h = height / steps;
      addBox(tier, [w, h + 0.02, w], [cx, baseY + i * h + h * 0.5, cz], mats.gold);
    }
    // Finial tip
    addBox(tier, [0.14, 0.42, 0.14], [cx, baseY + height + 0.18, cz], mats.gold);
  };

  // --- Tier 0: Front outer curtain wall, arched glowing gatehouse, & battlements ---
  // Left & right front wall wings
  addBox(0, [1.85, 1.85, 0.72], [-1.75, 0.925, 1.65], mats.stoneBrick);
  addBox(0, [2.05, 1.85, 0.72], [1.85, 0.925, 1.65], mats.stoneBrick);
  addCrenels(0, -2.55, -1.0, 2.02, 1.65, 0.52);
  addCrenels(0, 1.0, 2.7, 2.02, 1.65, 0.52);
  // Gatehouse piers & lintel framing an open arched doorway
  addBox(0, [0.68, 2.25, 0.95], [-0.82, 1.125, 1.72], mats.stoneBrick);
  addBox(0, [0.68, 2.25, 0.95], [0.82, 1.125, 1.72], mats.stoneBrick);
  addBox(0, [2.32, 0.62, 0.98], [0, 2.02, 1.72], mats.stoneBrick);
  // Stepped arch corners inside gate opening
  addBox(0, [0.28, 0.32, 0.92], [-0.36, 1.56, 1.72], mats.stoneBrick);
  addBox(0, [0.28, 0.32, 0.92], [0.36, 1.56, 1.72], mats.stoneBrick);
  addCrenels(0, -1.0, 1.0, 2.48, 1.76, 0.50);
  // Warm glowing amber inner gate chamber (warm glow without white blowout)
  const gateGlowMat = new T.MeshStandardMaterial({ color: 0xffa640, emissive: new T.Color(0xff8420), emissiveIntensity: 1.15, roughness: 0.6 });
  const gateGlow = addBox(0, [0.92, 1.65, 0.16], [0, 0.85, 1.28], gateGlowMat, false);
  // Side perimeter walls
  addBox(0, [0.70, 1.75, 3.8], [-2.75, 0.875, -0.15], mats.stoneBrick);
  addBox(0, [0.70, 1.75, 3.8], [2.85, 0.875, -0.15], mats.stoneBrick);
  // Small corner buttresses in front of gate
  addBox(0, [0.58, 0.48, 0.52], [-1.38, 0.24, 2.15], mats.cobble);
  addBox(0, [0.58, 0.48, 0.52], [1.38, 0.24, 2.15], mats.cobble);

  // --- Tier 1: Left square watchtower & right corner turret ---
  addBox(1, [1.38, 3.65, 1.38], [-2.68, 1.825, 1.05], mats.stoneBrick);
  addBox(1, [1.62, 0.36, 1.62], [-2.68, 3.78, 1.05], mats.stoneBrick);
  addCrenels(1, -3.32, -2.04, 4.10, 1.70, 0.42);
  addCrenels(1, -3.32, -2.04, 4.10, 0.40, 0.42);
  // Dark slit window on left watchtower
  addBox(1, [0.24, 0.62, 0.08], [-2.68, 2.85, 1.75], mats.darkWindow, false);

  addBox(1, [1.28, 3.35, 1.28], [2.72, 1.675, 0.45], mats.stoneBrick);
  addBox(1, [1.48, 0.30, 1.48], [2.72, 3.48, 0.45], mats.stoneBrick);
  addBox(1, [0.22, 0.55, 0.08], [2.72, 2.65, 1.10], mats.darkWindow, false);

  // --- Tier 2: Inner keep masonry & flanking upper towers ---
  addBox(2, [3.8, 3.1, 2.8], [0.05, 1.55, -0.45], mats.stoneBrick);
  addBox(2, [2.6, 4.1, 2.2], [0.25, 2.05, -0.65], mats.crackedBrick);
  // Left-mid turret shaft
  addBox(2, [1.15, 3.85, 1.15], [-1.35, 1.925, -0.15], mats.stoneBrick);
  // Back-left & back-right turret shafts
  addBox(2, [1.05, 4.25, 1.05], [-0.95, 2.125, -1.25], mats.diorite);
  addBox(2, [1.10, 4.15, 1.10], [1.62, 2.075, -0.85], mats.stoneBrick);

  // --- Tier 3: Central grand tower & gleaming golden spires ---
  addBox(3, [1.55, 5.15, 1.55], [0.42, 2.575, -0.75], mats.stoneBrick);
  addBox(3, [1.76, 0.30, 1.76], [0.42, 5.22, -0.75], mats.diorite);
  // Central tall golden spire
  addSpire(3, 0.42, 5.36, -0.75, 1.48, 1.95, 6);
  // Flanking golden spires matching the GIF silhouette
  addSpire(3, -1.35, 3.85, -0.15, 0.88, 1.10, 4);
  addSpire(3, -0.85, 4.25, -1.15, 0.96, 1.30, 5);
  addSpire(3, 1.62, 4.15, -0.85, 1.02, 1.38, 5);
  addSpire(3, 2.72, 3.62, 0.45, 1.10, 1.42, 5);

  // --- Tier 4: Waving pennant flag, warm gatehouse lanterns, & wall-base bushes ---
  const flagPole = addBox(4, [0.09, 0.95, 0.09], [0.42, 7.72, -0.75], mats.gold);
  const flagGroup = new T.Group(); flagGroup.position.set(0.46, 7.98, -0.75);
  const flagSegs = [0, 1, 2].map(i => {
    const seg = new T.Mesh(new T.BoxGeometry(0.32, 0.24 - i * 0.04, 0.05), i === 0 ? mats.gold : mats.flagCloth);
    seg.position.set(0.18 + i * 0.30, 0, 0);
    flagGroup.add(seg);
    return seg;
  });
  tiers[4].add(flagGroup);

  // Two glowing hanging lanterns flanking the front gate arch
  const lanternMat = new T.MeshStandardMaterial({ color: 0xffd070, emissive: new T.Color(0xffa430), emissiveIntensity: 1.65, roughness: 0.4 });
  const lanterns = [];
  for (const lx of [-0.95, 0.95]) {
    const lg = new T.Group(); lg.position.set(lx, 1.56, 2.26);
    const body = new T.Mesh(new T.BoxGeometry(0.24, 0.32, 0.24), lanternMat); lg.add(body);
    const cap = new T.Mesh(new T.BoxGeometry(0.30, 0.07, 0.30), mats.darkSteel); cap.position.y = 0.18; lg.add(cap);
    const base = new T.Mesh(new T.BoxGeometry(0.30, 0.06, 0.30), mats.darkSteel); base.position.y = -0.18; lg.add(base);
    tiers[4].add(lg);
    lanterns.push(lg);
  }
  const gateLight = new T.PointLight(0xff9b38, 0, 9.5, 1.7);
  gateLight.position.set(0, 1.5, 2.6);
  root.add(gateLight);
  const spireLight = new T.PointLight(0xffcc66, 0, 11.0, 1.6);
  spireLight.position.set(0.4, 6.2, 0.8);
  root.add(spireLight);

  // Small dark-green leaf bushes at the base of the castle walls
  for (const [bx, by, bz, sx, sy, sz] of [
    [-2.05, 0.32, 2.22, 0.65, 0.65, 0.55], [1.95, 0.38, 2.22, 0.55, 0.78, 0.55],
    [2.52, 0.28, 2.18, 0.50, 0.55, 0.50], [-3.25, 0.28, 1.85, 0.52, 0.55, 0.52],
  ]) addBox(4, [sx, sy, sz], [bx, by, bz], mats.leaves);

  // --- Floating Block Cluster (22 authentic Minecraft blocks that ALL swirl and land into the castle) ---
  // Every block stays solid & visible — none disappear. Each flies along a sweeping spiral arc from its
  // floating position p0 into its exact architectural socket p1 on the castle's walls, keep, and battlements.
  const clusterDefs = [
    // [startPos p0, castleSocket p1, size, matKey, swirlDir, arcHeight, startDelay]
    // Front-upper keep & gatehouse parapet hero blocks (matching the GIF's iconic dark obsidian / gold / diorite accents)
    [[-1.65, 4.75, 0.20], [-0.95, 3.88, 0.38], 0.66, 'obsidian',   1, 1.3, 0.00],
    [[-0.45, 5.05, -0.25], [0.05, 3.72, 0.52], 0.68, 'obsidian',  -1, 1.5, 0.06],
    [[0.65, 4.95, 0.15],  [0.82, 4.22, 0.18], 0.66, 'diorite',     1, 1.4, 0.12],
    [[1.75, 4.45, -0.15], [1.28, 3.32, 0.62], 0.72, 'gold',       -1, 1.2, 0.18],
    [[-1.35, 3.85, -0.10], [-1.52, 3.32, 0.35], 0.66, 'quartz',    1, 1.1, 0.04],
    [[-0.25, 4.05, 0.45], [-0.15, 2.76, 1.48], 0.72, 'obsidian',  -1, 1.3, 0.24],
    [[0.88, 3.90, -0.35], [0.68, 3.38, 0.68], 0.66, 'obsidian',    1, 1.2, 0.20],
    [[-0.40, 3.05, 0.25], [-0.72, 3.12, 0.86], 0.66, 'diorite',   -1, 1.0, 0.10],
    [[0.68, 3.05, 0.35],  [1.48, 3.85, 0.22], 0.64, 'stoneBrick',  1, 1.3, 0.15],
    [[1.82, 2.85, 0.10],  [2.12, 3.12, 0.48], 0.66, 'stoneBrick', -1, 1.1, 0.08],
    // Outer wall & tower masonry blocks flying in from the cluster
    [[-1.85, 2.65, 0.30], [-2.18, 2.38, 1.22], 0.66, 'gold',       1, 0.9, 0.02],
    [[0.10, 2.45, -0.40], [0.42, 4.82, 0.12], 0.64, 'quartz',     -1, 1.6, 0.28],
    [[1.25, 2.15, -0.20], [1.98, 2.38, 1.25], 0.64, 'stoneBrick',  1, 0.9, 0.05],
    [[-0.95, 2.00, 0.35], [-1.32, 2.62, 0.98], 0.66, 'diorite',   -1, 1.0, 0.14],
    [[-1.78, 1.35, 0.15], [-2.68, 3.45, 1.28], 0.64, 'stoneBrick', 1, 1.2, 0.07],
    [[-0.55, 1.25, 0.45], [-0.92, 2.48, 1.38], 0.64, 'crackedBrick', -1, 0.9, 0.11],
    [[0.45, 1.38, -0.15], [0.52, 2.68, 1.28], 0.64, 'glowstone',   1, 1.0, 0.16],
    [[1.38, 1.28, 0.25],  [2.68, 3.22, 0.72], 0.64, 'cobble',     -1, 1.1, 0.09],
    [[0.15, 3.55, -0.75], [-0.32, 4.35, -0.15], 0.62, 'gold',      1, 1.5, 0.22],
    [[-1.05, 3.15, -0.55], [-1.62, 3.92, -0.05], 0.60, 'diorite', -1, 1.3, 0.19],
    [[1.20, 3.45, 0.65],  [1.75, 2.68, 0.96], 0.60, 'quartz',      1, 1.0, 0.13],
    [[-0.15, 1.85, -0.65], [0.95, 2.42, 1.38], 0.62, 'stoneBrick', -1, 0.8, 0.03],
  ];
  const cluster = clusterDefs.map(([p0, p1, sz, matKey, swirlDir, arcH, delay], i) => {
    const m = new T.Mesh(new T.BoxGeometry(sz, sz, sz), mats[matKey]);
    m.castShadow = m.receiveShadow = true;
    root.add(m);
    return { mesh: m, p0: new T.Vector3(...p0), p1: new T.Vector3(...p1), sz, swirlDir, arcH, delay, seed: i };
  });

  parent.add(root);
  return { root, tiers, cluster, flagSegs, flagPole, lanterns, gateGlow, gateLight, spireLight };
}

/** Build dark weathered stone-brick materials: index 0 is plain dark stone (no lava), 1..3 have bold molten lava cracks. */
function makeLavaStoneMaterials() {
  const variants = [];
  for (let v = 0; v < 4; v++) {
    const colC = document.createElement('canvas'); colC.width = colC.height = 128;
    const cg = colC.getContext('2d');
    const emC = document.createElement('canvas'); emC.width = emC.height = 128;
    const eg = emC.getContext('2d');

    // Darker weathered charcoal/deepslate stone-brick matching the reference image
    cg.fillStyle = '#4e4744'; cg.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 16) {
      for (let x = 0; x < 128; x += 16) {
        const r = rand(x + v * 37, y + v * 19, 83);
        const shade = Math.round(54 + r * 36);
        cg.fillStyle = `rgb(${shade + 8},${shade + 2},${shade - 2})`;
        cg.fillRect(x, y, 16, 16);
      }
    }
    // Deep mortar grooves & subtle weathered top bevel
    cg.fillStyle = '#1f1b1a';
    cg.fillRect(0, 0, 128, 6); cg.fillRect(0, 62, 128, 6);
    cg.fillRect(60, 0, 6, 64); cg.fillRect(26, 64, 6, 64); cg.fillRect(96, 64, 6, 64);
    cg.fillStyle = 'rgba(220, 200, 188, 0.18)';
    cg.fillRect(0, 6, 128, 3); cg.fillRect(0, 68, 128, 3);

    // Plain dark stone has ZERO lava emissive; variants 1..3 have blazing molten lava cracks
    eg.fillStyle = '#000000'; eg.fillRect(0, 0, 128, 128);
    if (v > 0) {
      const veins = v === 1
        ? [[[28, 0], [40, 38], [62, 64], [50, 98], [68, 128]]]
        : v === 2
          ? [[[94, 0], [78, 40], [56, 68], [74, 102], [58, 128]]]
          : [[[0, 58], [44, 64], [76, 48], [128, 66]]];

      const strokeVein = (ctx, pts, color, width) => {
        ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
        ctx.stroke();
      };
      for (const pts of veins) {
        strokeVein(cg, pts, '#1a0a06', 20);
        strokeVein(cg, pts, '#ff5e0c', 11);
        strokeVein(cg, pts, '#fff29c', 4.5);
        strokeVein(eg, pts, '#d42400', 20);
        strokeVein(eg, pts, '#ff6e0e', 12);
        strokeVein(eg, pts, '#fff8b8', 5.5);
      }
    }

    const colTex = new T.CanvasTexture(colC);
    colTex.magFilter = colTex.minFilter = T.NearestFilter; colTex.colorSpace = T.SRGBColorSpace;
    const emTex = new T.CanvasTexture(emC);
    emTex.magFilter = emTex.minFilter = T.NearestFilter; emTex.colorSpace = T.SRGBColorSpace;

    variants.push(new T.MeshStandardMaterial({
      map: colTex,
      emissive: new T.Color(v > 0 ? 0xff7814 : 0x000000),
      emissiveMap: v > 0 ? emTex : null,
      emissiveIntensity: v > 0 ? 4.8 : 0,
      roughness: 0.78,
      metalness: 0.12,
      transparent: true,
      opacity: 0,
    }));
  }
  return variants;
}

// Chunky bold 5x6 voxel glyphs for 3D cracked-lava-stone "BLOCKY" & "STUDIO"
const TITLE_GLYPHS = {
  B: ['11110', '11011', '11110', '11011', '11011', '11110'],
  L: ['11000', '11000', '11000', '11000', '11000', '11111'],
  O: ['01110', '11011', '11011', '11011', '11011', '01110'],
  C: ['01111', '11000', '11000', '11000', '11000', '01111'],
  K: ['11011', '11010', '11100', '11100', '11010', '11011'],
  Y: ['11011', '11011', '01110', '00100', '00100', '00100'],
  S: ['01111', '11000', '01110', '00011', '00011', '11110'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100'],
  U: ['11011', '11011', '11011', '11011', '11011', '01110'],
  D: ['11110', '11011', '11011', '11011', '11011', '11110'],
  I: ['11111', '00100', '00100', '00100', '00100', '11111'],
};

/** Build 3D dark stone-brick words ("BLOCKY" left, "STUDIO" right) with selective glowing lava cracks + crack sparkles. */
function buildLavaTitleWords(parent, gy) {
  const mats = makeLavaStoneMaterials();
  const root = new T.Group(); root.name = 'blockyStudio3DTitle';
  root.visible = false;
  parent.add(root);

  const cell = 0.130, gap = 0.11, depth = 0.36;
  const blockGeo = new T.BoxGeometry(cell * 1.02, cell * 1.02, depth);
  const crackAnchors = [];

  const addWord = (word, centerPos, rotY, sideSign) => {
    const wg = new T.Group();
    wg.position.set(...centerPos);
    wg.rotation.y = rotY;
    root.add(wg);

    const letterW = 5 * cell;
    const totalW = word.length * letterW + (word.length - 1) * gap;
    const totalH = 6 * cell;
    let bi = 0;

    for (let li = 0; li < word.length; li++) {
      const glyph = TITLE_GLYPHS[word[li]]; if (!glyph) continue;
      const lx0 = -totalW * 0.5 + li * (letterW + gap);
      for (let r = 0; r < 6; r++) {
        for (let c = 0; c < 5; c++) {
          if (glyph[r][c] !== '1') continue;
          const tx = lx0 + (c + 0.5) * cell;
          const ty = totalH * 0.5 - (r + 0.5) * cell;
          const seed = bi * 13 + (sideSign > 0 ? 500 : 100);
          // Only ~30% of blocks have glowing lava cracks; the remaining ~70% are plain dark stone-brick!
          const hasCrack = rand(li * 17 + r, c * 11 + (sideSign > 0 ? 7 : 3), 109) < 0.31;
          const mat = hasCrack ? mats[1 + (bi % 3)] : mats[0];
          const m = new T.Mesh(blockGeo, mat);
          m.position.set(tx, ty, 0);
          wg.add(m);
          if (hasCrack) crackAnchors.push({ wg, x: tx, y: ty, seed });
          bi++;
        }
      }
    }
    return wg;
  };

  // Upper-left "BLOCKY" & upper-right "STUDIO" framing the golden castle spire cleanly inside 16:9
  const leftWord = addWord('BLOCKY', [-4.55, gy + 5.72, 2.75], -0.10, -1);
  const rightWord = addWord('STUDIO', [4.15, gy + 5.72, 2.75], -0.14, 1);

  // Warm front lights illuminating the dark stone-brick faces so they read crisply without washing out
  const lightL = new T.PointLight(0xffcba0, 0, 12.0, 1.4); lightL.position.set(-4.5, gy + 6.0, 5.5);
  const lightR = new T.PointLight(0xffcba0, 0, 12.0, 1.4); lightR.position.set(4.1, gy + 6.0, 5.5);
  root.add(lightL, lightR);

  // Fiery lava sparkles rising directly out of the cracked lava blocks!
  const sparkHot = new T.MeshBasicMaterial({ color: 0xfff29c });
  const sparkLava = new T.MeshBasicMaterial({ color: 0xff6e12 });
  const sparks = Array.from({ length: 48 }, (_, i) => {
    const anchor = crackAnchors[i % Math.max(1, crackAnchors.length)];
    const m = new T.Mesh(new T.BoxGeometry(0.045, 0.105, 0.045), (i % 3 === 0) ? sparkHot : sparkLava);
    m.visible = false;
    anchor.wg.add(m);
    return {
      mesh: m, x0: anchor.x, y0: anchor.y, seed: i,
      vx: (rand(i, 1, 97) - 0.5) * 0.72,
      vy: 0.55 + rand(i, 2, 97) * 1.15,
      vz: 0.22 + rand(i, 3, 97) * 0.55,
      period: 0.55 + rand(i, 4, 97) * 0.55,
      offset: rand(i, 5, 97),
    };
  });

  return { root, mats, sparks, lightL, lightR, leftWord, rightWord };
}

/** Build the complete Blocky Studio Logo stage, props, lighting, and animation driver. */
export async function createBlockStudioLogo(stage, { origin = [0, 3, 0], duration = 4.0 } = {}) {
  const { scene } = stage;
  const [ox, gy, oz] = origin;
  const group = new T.Group(); group.name = 'blockStudioLogo'; group.position.set(ox, 0, oz);
  scene.add(group);

  // Load authentic Minecraft block textures
  const names = [
    'stone_bricks.png', 'cracked_stone_bricks.png', 'cobblestone.png', 'gold_block.png',
    'diorite.png', 'quartz_block_side.png', 'obsidian.png', 'glowstone.png',
    'furnace_front_on.png', 'furnace_side.png', 'furnace_top.png', 'anvil.png',
    'oak_leaves.png', 'spruce_planks.png', 'dark_oak_planks.png',
  ];
  const loaded = Object.fromEntries(await Promise.all(names.map(async n => [n.replace('.png', ''), await blockTex(n)])));
  const std = (tex, extra = {}) => new T.MeshStandardMaterial({ map: tex, roughness: 0.82, metalness: 0.06, ...extra });

  const mats = {
    stoneBrick: std(loaded.stone_bricks, { roughness: 0.85 }),
    crackedBrick: std(loaded.cracked_stone_bricks, { roughness: 0.88 }),
    cobble: std(loaded.cobblestone, { roughness: 0.9 }),
    gold: std(loaded.gold_block, { roughness: 0.58, metalness: 0.35 }),
    diorite: std(loaded.diorite, { roughness: 0.82 }),
    quartz: std(loaded.quartz_block_side, { roughness: 0.72 }),
    obsidian: std(loaded.obsidian, { roughness: 0.48, metalness: 0.22, emissive: new T.Color(0x281038), emissiveIntensity: 0.22 }),
    glowstone: std(loaded.glowstone, { roughness: 0.45, emissive: new T.Color(0xffb444), emissiveIntensity: 1.15 }),
    furnaceFront: std(loaded.furnace_front_on, { emissive: new T.Color(0xff5e14), emissiveIntensity: 0.75 }),
    furnaceSide: std(loaded.furnace_side),
    furnaceTop: std(loaded.furnace_top),
    anvil: std(loaded.anvil, { roughness: 0.55, metalness: 0.55 }),
    leaves: std(loaded.oak_leaves, { color: 0x5c8a38, roughness: 0.9 }),
    wood: std(loaded.spruce_planks, { roughness: 0.85 }),
    darkWood: std(loaded.dark_oak_planks, { roughness: 0.88 }),
    metal: new T.MeshStandardMaterial({ color: 0x3b3d42, roughness: 0.52, metalness: 0.68 }),
    darkSteel: new T.MeshStandardMaterial({ color: 0x1e2024, roughness: 0.48, metalness: 0.75 }),
    brass: new T.MeshStandardMaterial({ color: 0xb68b44, roughness: 0.35, metalness: 0.82 }),
    bulb: new T.MeshBasicMaterial({ color: 0xfff0cc }),
    darkWindow: new T.MeshBasicMaterial({ color: 0x100d0b }),
    flagCloth: new T.MeshStandardMaterial({ color: 0xf4e4b8, emissive: new T.Color(0xc48b28), emissiveIntensity: 0.35, roughness: 0.6 }),
  };

  // --- Soundstage Trusses & Volumetric Spotlights ---
  const trussMat = new T.MeshStandardMaterial({ color: 0x26262a, roughness: 0.62, metalness: 0.65 });
  // Vertical truss towers (far left & far right)
  addTruss(group, [-7.8, gy, 4.6], [-7.8, gy + 7.6, 4.6], 0.52, trussMat);
  addTruss(group, [7.8, gy, 4.6], [7.8, gy + 7.6, 4.6], 0.52, trussMat);
  addTruss(group, [-7.8, gy, -4.5], [-7.8, gy + 7.6, -4.5], 0.52, trussMat);
  addTruss(group, [7.8, gy, -4.5], [7.8, gy + 7.6, -4.5], 0.52, trussMat);
  // Overhead trusses
  addTruss(group, [-7.8, gy + 7.3, 4.6], [7.8, gy + 7.3, 4.6], 0.46, trussMat);
  addTruss(group, [-7.8, gy + 7.2, -1.8], [7.8, gy + 7.2, -1.8], 0.46, trussMat);
  addTruss(group, [-7.8, gy + 7.3, 4.6], [-7.8, gy + 7.2, -1.8], 0.42, trussMat);
  addTruss(group, [7.8, gy + 7.3, 4.6], [7.8, gy + 7.2, -1.8], 0.42, trussMat);

  const spots = [
    addSpotlight(group, [-5.4, gy + 6.3, 2.0], [-1.8, gy + 1.0, 0.4], { metalMat: mats.darkSteel, bulbMat: mats.bulb, coneLen: 10.2, coneRad: 2.6, opacity: 0.08 }),
    addSpotlight(group, [-2.8, gy + 6.1, -1.2], [-2.2, gy + 1.2, -0.5], { metalMat: mats.darkSteel, bulbMat: mats.bulb, coneLen: 9.0, coneRad: 2.3, opacity: 0.06 }),
    addSpotlight(group, [-1.5, gy + 7.2, 0.2], [-2.6, gy + 0.6, 0.5], { metalMat: mats.darkSteel, bulbMat: mats.bulb, coneLen: 9.4, coneRad: 2.8, opacity: 0.07 }),
    addSpotlight(group, [1.6, gy + 7.2, 0.2], [2.8, gy + 0.6, 0.5], { metalMat: mats.darkSteel, bulbMat: mats.bulb, coneLen: 9.4, coneRad: 2.8, opacity: 0.07 }),
    addSpotlight(group, [4.6, gy + 6.2, 0.6], [2.0, gy + 1.0, 0.4], { metalMat: mats.darkSteel, bulbMat: mats.bulb, coneLen: 10.0, coneRad: 2.6, opacity: 0.08 }),
    addSpotlight(group, [6.2, gy + 2.85, 1.4], [2.2, gy + 2.0, 0.2], { metalMat: mats.darkSteel, bulbMat: mats.bulb, coneLen: 8.2, coneRad: 2.0, opacity: 0.06, stand: true, gy }),
  ];

  // Broad, even studio lighting from wide flanking positions (NO central light shining directly on the central tower)
  const rimSpotL = new T.SpotLight(0xffddb0, 20, 34, Math.PI / 2.2, 0.90, 1.2);
  rimSpotL.position.set(-6.8, gy + 6.6, 6.2); rimSpotL.target.position.set(-1.5, gy + 1.5, 0.2);
  rimSpotL.castShadow = true;
  rimSpotL.shadow.mapSize.set(2048, 2048);
  rimSpotL.shadow.bias = -0.0005;
  group.add(rimSpotL, rimSpotL.target);

  const rimSpotR = new T.SpotLight(0xffddb0, 20, 34, Math.PI / 2.2, 0.90, 1.2);
  rimSpotR.position.set(6.8, gy + 6.6, 6.2); rimSpotR.target.position.set(1.5, gy + 1.5, 0.2);
  group.add(rimSpotR, rimSpotR.target);

  // Even studio side & background wash lights so trusses, chair, equipment, and corners read clearly
  const washL = new T.PointLight(0xd8c2a6, 12, 24, 1.3);
  washL.position.set(-6.8, gy + 5.2, 2.8);
  const washR = new T.PointLight(0xd8c2a6, 12, 24, 1.3);
  washR.position.set(6.8, gy + 5.2, 2.8);
  const backWash = new T.PointLight(0xc2b09c, 9, 26, 1.3);
  backWash.position.set(0, gy + 5.4, -6.5);
  group.add(washL, washR, backWash);

  // Warm key/fill on villager cameraman, twin-reel camera, & foreground dolly
  const frontFill = new T.PointLight(0xffd6ac, 8.5, 16, 1.4);
  frontFill.position.set(-4.2, gy + 3.4, 8.2);
  group.add(frontFill);
  const rightFill = new T.PointLight(0xffc690, 5.5, 14, 1.5);
  rightFill.position.set(4.5, gy + 3.0, 7.2);
  group.add(rightFill);

  // --- Background Studio Props (Director's chair on far left, equipment cases on far right) ---
  const chair = new T.Group(); chair.position.set(-5.8, gy, 4.2); chair.rotation.y = 0.55;
  for (const [cx, cz, rz] of [[-0.28, -0.25, 0.18], [0.28, -0.25, -0.18], [-0.28, 0.25, 0.18], [0.28, 0.25, -0.18]]) {
    const leg = new T.Mesh(new T.BoxGeometry(0.06, 0.72, 0.06), mats.wood);
    leg.position.set(cx, 0.34, cz); leg.rotation.z = rz; chair.add(leg);
  }
  const seat = new T.Mesh(new T.BoxGeometry(0.68, 0.06, 0.56), mats.darkWood); seat.position.y = 0.62; chair.add(seat);
  for (const sx of [-0.32, 0.32]) {
    const backPost = new T.Mesh(new T.BoxGeometry(0.06, 0.72, 0.06), mats.wood);
    backPost.position.set(sx, 0.96, -0.26); chair.add(backPost);
  }
  const backCloth = new T.Mesh(new T.BoxGeometry(0.66, 0.32, 0.05), mats.darkWood); backCloth.position.set(0, 1.12, -0.26); chair.add(backCloth);
  group.add(chair);

  for (const [cx, cy, cz, w, h, d] of [[7.1, 0.45, 0.4, 0.95, 0.9, 0.8], [7.2, 1.25, 0.35, 0.82, 0.7, 0.72]]) {
    const box = new T.Mesh(new T.BoxGeometry(w, h, d), mats.darkSteel);
    box.position.set(cx, gy + cy, cz); group.add(box);
  }

  // --- Left Foreground: Dolly, Camera, and Villager (aimed directly at the castle) ---
  const leftStation = new T.Group();
  leftStation.position.set(-3.75, gy, 4.95);
  // Local +Z of both villager and camera lens faces the castle at [0.35, gy, -0.65]
  leftStation.rotation.y = Math.atan2(0.35 - (-3.75), -0.65 - 4.95);
  const dolly = buildCameraDolly(leftStation, mats.metal, mats.darkSteel, mats.wood, mats.brass);
  const villager = await buildVillagerCameraman(leftStation, mats.metal, mats.wood);
  villager.root.position.set(0, 0, -0.78);
  villager.root.scale.setScalar(1.28);
  group.add(leftStation);

  // --- Foreground Floor: Redstone Circuit ---
  const redstone = buildRedstoneCircuit(group, gy);

  // --- Right Foreground: Furnace & Clapperboard ---
  const furnace = buildFurnaceRig(group, mats, gy);
  furnace.root.position.set(3.25, gy, 4.35);
  furnace.root.rotation.y = -0.52;

  // --- Center Stage: Floating Block Cluster + Rising Castle ---
  const castle = buildCastleAndCluster(group, mats, gy);
  castle.root.position.set(0.35, gy, -0.65);

  // --- 3D Swirling Molten-Cracked "BLOCKY" (left) & "STUDIO" (right) Words ---
  const titleWords = buildLavaTitleWords(group, gy);

  // --- Floating Dust Motes / Golden Sparkles in the Spotlights ---
  const moteMat = new T.MeshBasicMaterial({ color: 0xffdf9a, transparent: true, opacity: 0.75 });
  const motes = Array.from({ length: 48 }, (_, i) => {
    const sz = 0.025 + rand(i, 1, 31) * 0.032;
    const m = new T.Mesh(new T.BoxGeometry(sz, sz, sz), moteMat);
    const x = (rand(i, 2, 31) - 0.5) * 6.5;
    const y0 = gy + 0.6 + rand(i, 3, 31) * 5.8;
    const z = -1.8 + rand(i, 4, 31) * 4.2;
    m.position.set(x, y0, z);
    group.add(m);
    return { mesh: m, x, y0, z, speed: 0.18 + rand(i, 5, 31) * 0.25, phase: rand(i, 6, 31) * Math.PI * 2 };
  });

  /** Apply balanced studio soundstage lighting (even ambient + gentle center focus, no glare). */
  function lightStage() {
    scene.background = new T.Color(0x161312);
    scene.fog = new T.FogExp2(0x181412, 0.015);
    stage.hemi.color.setHex(0x7c6e5e);
    stage.hemi.groundColor.setHex(0x352d26);
    stage.hemi.intensity = 1.35;
    stage.sun.color.setHex(0xffe0bc);
    stage.sun.intensity = 0.85;
    stage.sun.position.set(2, gy + 14, 8);
    stage.renderer.toneMappingExposure = 1.02;
  }

  /** Update every animated element for local time t in [0, duration]. */
  function update(t) {
    const u = clamp(t / duration);

    // 1. Camera reels spin, camera tilts up with the rising castle, & villager subtly cranks/breathes
    const reelSpin = t * 4.4;
    dolly.reelBack.rotation.x = reelSpin;
    dolly.reelFront.rotation.x = reelSpin;
    dolly.crank.rotation.x = reelSpin * 1.4;
    dolly.head.rotation.x = -0.04 - smooth(1.3, 2.6, t) * 0.14;
    villager.head.rotation.y = Math.sin(t * 0.9) * 0.05;
    villager.head.rotation.x = -0.05 + smooth(1.3, 2.5, t) * -0.14; // glances up as castle rises
    villager.armR.rotation.x = -1.18 + Math.sin(reelSpin * 1.4) * 0.08;

    // 2. Redstone circuit: initial activation wave (0..0.95s) + continuous hot-orange traveling surges over deep crimson wire
    const sigFront = smooth(0.0, 0.95, t);
    const waveA = (t * 0.85) % 1.15;
    const waveB = ((t * 0.85 + 0.58) % 1.15);
    let lightAX = -4.2, lightAZ = 5.2, lightBX = 1.8, lightBZ = 5.2;
    for (const tile of redstone.tiles) {
      const lit = smooth(tile.p - 0.06, tile.p + 0.02, sigFront);
      // Hot traveling surge crests (sharp bright-orange/white-red peak over deep crimson base)
      const headBoost = Math.exp(-(((tile.p - sigFront) / 0.08) ** 2)) * (1 - smooth(0.92, 1.25, t));
      const surgeA = Math.exp(-(((tile.p - waveA) / 0.09) ** 2));
      const surgeB = Math.exp(-(((tile.p - waveB) / 0.09) ** 2));
      const hot = Math.min(1, headBoost * 1.2 + Math.max(surgeA, surgeB) * 0.95) * lit;
      const flicker = 0.90 + 0.10 * Math.sin(t * 22 + tile.idx * 1.9);

      // Rich crimson base with crisp bright ruby-orange surge peaks (kept below bloom white-out)
      tile.mat.color.setRGB(lerp(0.22, 0.78, lit), lerp(0.02, 0.04 + hot * 0.10, lit), lerp(0.02, 0.02 + hot * 0.03, lit));
      tile.mat.emissive.setRGB(1.0, 0.05 + hot * 0.14, 0.02);
      tile.mat.emissiveIntensity = lerp(0.04, (0.65 + hot * 1.15) * flicker, lit);

      if (Math.abs(tile.p - Math.min(sigFront, waveA)) < 0.04) { lightAX = tile.x; lightAZ = tile.z; }
      if (Math.abs(tile.p - Math.min(sigFront, waveB)) < 0.04) { lightBX = tile.x; lightBZ = tile.z; }
    }
    redstone.pulseLightA.position.set(lightAX, gy + 0.42, lightAZ);
    redstone.pulseLightA.intensity = lerp(0.6, 1.8, smooth(0.0, 0.25, t));
    redstone.pulseLightB.position.set(lightBX, gy + 0.42, lightBZ);
    redstone.pulseLightB.intensity = smooth(0.45, 0.95, t) * 1.4;

    // Sizzling redstone dust sparks popping upward from energized nodes
    for (const sp of redstone.rsSparks) {
      if (sigFront < sp.tile.p) { sp.mesh.visible = false; continue; }
      const phase = ((t * 1.8 + sp.seed * 0.37) % 1);
      sp.mesh.visible = true;
      sp.mesh.position.set(
        sp.tile.x + Math.sin(t * 6 + sp.seed) * 0.10,
        gy + 0.04 + phase * 0.34,
        sp.tile.z + Math.cos(t * 5 + sp.seed) * 0.10,
      );
      sp.mesh.scale.setScalar(Math.sin(phase * Math.PI) * 1.15);
    }

    // 3. Stove flares with surging flames & fire sparkles (restrained emissive so flame shapes & logs stay clear)
    const ignite = smooth(0.78, 1.05, t);
    const surge = smooth(1.05, 1.85, t);
    const flicker = 0.86 + 0.14 * Math.sin(t * 27) + 0.08 * Math.cos(t * 41);
    furnace.fireMat.emissiveIntensity = (0.95 + ignite * 0.75) * flicker;
    furnace.fireLight.intensity = (1.4 + ignite * 1.8) * flicker;

    // Animated layered flames inside the arched stove firebox (grow tall as stove surges)
    for (const fl of furnace.flames) {
      const dance = 0.78 + 0.28 * Math.sin(t * 19 + fl.phase) + 0.16 * Math.cos(t * 31 + fl.phase * 1.7);
      const tall = (1.0 + surge * 0.95) * dance;
      fl.mesh.scale.set(0.9 + 0.15 * Math.sin(t * 14 + fl.phase), tall, 1.0);
      fl.mesh.position.y = fl.baseY + (tall - 1.0) * fl.baseH * 0.5;
    }

    // Clapperboard arm: starts open (+0.38 rad), slams shut at t = 1.00..1.12s with crisp bounce
    const clapHitT = 1.12;
    const clapK = smooth(0.98, clapHitT, t);
    const clapBounce = t > clapHitT && t < clapHitT + 0.18 ? Math.sin((t - clapHitT) / 0.18 * Math.PI) * 0.05 : 0;
    furnace.clapPivot.rotation.z = lerp(0.38, 0.0, clapK) + clapBounce;

    // Clapperboard impact spark burst & smoke puff when the arm slams down!
    const dtClap = t - clapHitT;
    furnace.clapFlash.intensity = dtClap >= 0 && dtClap < 0.25 ? Math.exp(-dtClap * 14) * 7.5 : 0;
    for (const sp of furnace.clapSparks) {
      if (dtClap <= 0 || dtClap > sp.life) {
        sp.mesh.visible = false;
      } else {
        sp.mesh.visible = true;
        const k = dtClap / sp.life;
        // Origin at right impact edge of the clapperboard (0.52, 0.56, 0.08)
        const px = 0.50 + sp.vx * dtClap;
        const py = 0.56 + sp.vy * dtClap - 2.6 * dtClap * dtClap;
        const pz = 0.08 + sp.vz * dtClap;
        sp.mesh.position.set(px, py, pz);
        // Orient spark streak along its instantaneous velocity
        const vyNow = sp.vy - 5.2 * dtClap;
        sp.mesh.rotation.set(0, 0, Math.atan2(vyNow, sp.vx) - Math.PI * 0.5);
        sp.mesh.scale.set(1 - k * 0.5, (1 - k * 0.35) * (1.2 - k * 0.5), 1 - k * 0.5);
      }
    }
    for (const sm of furnace.clapSmokes) {
      const loc = dtClap - sm.seed * 0.05;
      if (loc <= 0 || loc > 0.95) {
        sm.mesh.visible = false;
      } else {
        sm.mesh.visible = true;
        const k = loc / 0.95;
        sm.mesh.position.set(0.55 + k * 0.32 + Math.sin(sm.seed * 2.1) * 0.15, 0.62 + k * 0.65, 0.08 + k * 0.12);
        sm.mesh.scale.setScalar(lerp(0.5, 1.5, k));
        sm.mesh.material.opacity = Math.sin(k * Math.PI) * 0.38;
      }
    }

    // Stove ambient square embers rising from the chimney top (always active)
    for (const sp of furnace.chimneySparks) {
      const phase = ((t * 0.95 + sp.seed * 0.19) % 1);
      sp.mesh.position.set(
        furnace.stoveX + Math.sin(sp.seed * 3.7 + t * 3.2) * 0.24,
        2.28 + phase * 1.15,
        furnace.stoveZ - 0.06 + Math.cos(sp.seed * 2.9 + t * 2.6) * 0.20,
      );
      sp.mesh.scale.setScalar(Math.sin(phase * Math.PI) * 1.15);
    }

    // Stove erupting fire sparkles pouring out of the firebox mouth & up past the chimney
    const sparkIntensity = smooth(0.65, 1.25, t);
    for (const sp of furnace.stoveSparks) {
      if (sparkIntensity <= 0.02) { sp.mesh.visible = false; continue; }
      const phase = ((t / sp.period + sp.offset) % 1);
      const age = phase * sp.period;
      sp.mesh.visible = true;
      const sx = furnace.stoveX + sp.vx * age + Math.sin(t * 7 + sp.seed) * 0.08;
      const sy = 0.72 + sp.vy * age - 0.55 * age * age;
      const sz = furnace.stoveZ + 0.36 + sp.vz * age;
      sp.mesh.position.set(sx, sy, sz);
      const vyNow = sp.vy - 1.1 * age;
      sp.mesh.rotation.set(0.25, 0, Math.atan2(vyNow, sp.vx + 0.01) - Math.PI * 0.5);
      const fade = Math.sin(phase * Math.PI) * sparkIntensity;
      sp.mesh.scale.set(fade, fade * 1.15, fade);
    }

    // Chimney smoke puffs
    for (const sm of furnace.smokes) {
      const local = t - (0.85 + sm.seed * 0.18);
      if (local <= 0 || local > 1.35) {
        sm.mesh.visible = false;
      } else {
        sm.mesh.visible = true;
        const k = local / 1.35;
        sm.mesh.position.set(
          furnace.stoveX + Math.sin(local * 3.5 + sm.seed) * 0.22 + k * 0.18,
          2.32 + k * 1.45,
          furnace.stoveZ - 0.06 + Math.cos(local * 2.8 + sm.seed) * 0.16,
        );
        sm.mesh.scale.setScalar(lerp(0.55, 1.75, k));
        sm.mesh.rotation.set(local * 0.8, local * 1.1, 0);
        sm.mesh.material.opacity = Math.sin(k * Math.PI) * 0.34;
      }
    }

    // 4. Castle rises in 5 orchestrated tiers (t = 1.22 .. 2.65s)
    const tierWindows = [
      [1.22, 1.72, -2.8], // Tier 0: outer walls & gatehouse
      [1.38, 1.96, -4.2], // Tier 1: left watchtower & right turret
      [1.56, 2.16, -4.6], // Tier 2: inner keep
      [1.76, 2.48, -6.2], // Tier 3: central tower & golden spires
      [2.18, 2.62, -1.6], // Tier 4: flag, lanterns, bushes
    ];
    tierWindows.forEach(([a, b, dropY], idx) => {
      const tier = castle.tiers[idx];
      if (t <= a) {
        tier.visible = false;
      } else {
        tier.visible = true;
        const k = clamp((t - a) / (b - a));
        const r = easeOutBack(k);
        tier.position.y = lerp(dropY, 0, Math.min(r, 1.03));
        const sc = lerp(0.76, 1.0, smooth(a, b, t));
        tier.scale.set(sc, lerp(0.15, 1.0, smooth(a, b, t)), sc);
      }
    });

    // Gatehouse warm glow (spireLight kept off so the central tower never glares)
    const castleLit = smooth(1.55, 2.55, t);
    castle.gateLight.intensity = castleLit * (2.2 + 0.2 * Math.sin(t * 9));
    castle.spireLight.intensity = 0;
    // Waving pennant flag
    castle.flagSegs.forEach((seg, i) => {
      seg.position.z = Math.sin(t * 7.5 - i * 1.1) * (0.04 + i * 0.045);
      seg.rotation.y = Math.cos(t * 7.5 - i * 1.1) * 0.18;
    });

    // 5. Floating Block Cluster: EVERY block swirls on a sweeping 3D arc and snaps solidly into its castle socket
    for (const blk of castle.cluster) {
      const tStart = 1.16 + blk.delay;
      const tEnd = 2.38 + blk.delay;
      const uRaw = clamp((t - tStart) / (tEnd - tStart));
      const moveK = ease(uRaw);
      const flightEnv = Math.sin(uRaw * Math.PI); // 0 at start & landed, peaks at 1 mid-flight

      // Gentle hover before takeoff, zero once seated in the castle
      const bob = Math.sin(t * 2.4 + blk.seed * 1.3) * 0.11 * (1 - moveK);
      const base = blk.p0.clone().lerp(blk.p1, moveK);

      // Sweeping vortex swirl + upward arc during flight
      const swirlAng = flightEnv * blk.swirlDir * 1.85;
      const radBoost = 1.0 + flightEnv * 0.42;
      const cosA = Math.cos(swirlAng), sinA = Math.sin(swirlAng);
      const rx = (base.x * cosA - base.z * sinA) * radBoost;
      const rz = (base.x * sinA + base.z * cosA) * radBoost;
      const ry = base.y + bob + flightEnv * blk.arcH;

      // Crisp micro-settle bounce as the block locks into place on the castle
      const settle = uRaw > 0.82 && uRaw < 1.0 ? Math.sin((uRaw - 0.82) / 0.18 * Math.PI) * 0.06 : 0;
      blk.mesh.visible = true;
      blk.mesh.position.set(rx, ry + settle, rz);
      blk.mesh.rotation.set(
        Math.sin(t * 1.1 + blk.seed) * 0.08 * (1 - moveK) + flightEnv * blk.swirlDir * 1.1,
        Math.cos(t * 0.9 + blk.seed) * 0.08 * (1 - moveK) + swirlAng * 1.35,
        flightEnv * blk.swirlDir * 0.65,
      );
      blk.mesh.scale.setScalar(1.0);
    }

    // 6. 3D "BLOCKY" & "STUDIO" words appear in place around halfway (t = 1.85..2.35s) and spray lava sparkles from their cracks
    const wordShow = smooth(1.85, 2.35, t);
    titleWords.root.visible = wordShow > 0.01;
    const lavaPulse = 0.88 + 0.16 * Math.sin(t * 7.5);
    titleWords.mats.forEach((m, idx) => {
      m.opacity = wordShow;
      if (idx > 0) m.emissiveIntensity = wordShow * 5.2 * lavaPulse;
    });
    titleWords.lightL.intensity = wordShow * 13.5;
    titleWords.lightR.intensity = wordShow * 13.5;

    // Lava sparkles bursting and floating upward directly out of the glowing cracks
    for (const sp of titleWords.sparks) {
      if (wordShow <= 0.12) { sp.mesh.visible = false; continue; }
      const phase = ((t / sp.period + sp.offset) % 1);
      const age = phase * sp.period;
      sp.mesh.visible = true;
      sp.mesh.position.set(
        sp.x0 + sp.vx * age + Math.sin(t * 9 + sp.seed) * 0.04,
        sp.y0 + sp.vy * age - 0.45 * age * age,
        0.22 + sp.vz * age,
      );
      const vyNow = sp.vy - 0.9 * age;
      sp.mesh.rotation.set(0, 0, Math.atan2(vyNow, sp.vx + 0.01) - Math.PI * 0.5);
      const fade = Math.sin(phase * Math.PI) * wordShow;
      sp.mesh.scale.set(fade, fade * 1.2, fade);
    }

    // 7. Dust motes & sparkles drift upward in the warm beams
    const moteBoost = 1 + smooth(1.4, 2.5, t) * 0.6;
    for (const m of motes) {
      const dy = ((t * m.speed) % 4.5);
      m.mesh.position.set(
        m.x + Math.sin(t * 1.2 + m.phase) * 0.22,
        gy + 0.5 + ((m.y0 - gy + dy) % 6.2),
        m.z + Math.cos(t * 0.9 + m.phase) * 0.18,
      );
      m.mesh.scale.setScalar(moteBoost * (0.7 + 0.3 * Math.sin(t * 5 + m.phase)));
    }

    // Subtle spotlight beam pulse during castle reveal (kept restrained to prevent glare)
    const revealBoost = Math.sin(smooth(1.3, 2.6, t) * Math.PI) * 0.015;
    spots.forEach((s, i) => { s.coneMat.uniforms.uOpacity.value = (i === 2 || i === 3 ? 0.07 : 0.075) + revealBoost; });

    return u;
  }

  /** Standard hero camera matching blocky_studio_logo.gif framing, with subtle cinematic push-in. */
  function cameraAt(t) {
    const k = smooth(0, duration, t);
    return {
      pos: new T.Vector3(ox + lerp(-2.05, -1.70, k), gy + lerp(3.55, 3.65, k), oz + lerp(14.85, 14.05, k)),
      look: new T.Vector3(ox + 0.15, gy + lerp(2.60, 2.80, k), oz + 0.35),
      fov: lerp(43.5, 41.5, k),
    };
  }

  return { group, lightStage, update, cameraAt, duration, dolly, villager, redstone, furnace, castle, titleWords };
}

/**
 * Synthesize a cinematic 4.0s film-studio logo soundtrack synced to every visual beat (0 synth sweeps):
 * - 0.00-1.05s: 35mm camera reel whir (left), stereo-panning redstone crackle (left -> right), hearth bed, harp arpeggio
 * - 0.95-1.25s: stove ignition whoomph & crackling sparks (right) + crisp wooden clapperboard snap at t=1.12s
 * - 1.20-2.65s: stereo swirling block air swishes, stone-block lock thuds, timpani swell, 4-note French horn signature motif
 * - 1.95-4.00s: warm D-major-9 orchestral fanfare (strings, horns, subtle choir, golden bell chimes) + lava-crack sizzle
 */
export async function studioLogoSoundtrack(duration = 4.0) {
  const sr = 48000;
  const ctx = new OfflineAudioContext(2, Math.ceil((duration + 0.25) * sr), sr);
  const E = createEpicSound(ctx, { reverbSec: 1.8 });

  // Helper: stereo panner into E.sfx
  const sfxPan = p => {
    const pan = ctx.createStereoPanner();
    pan.pan.value = clamp(p, -1, 1);
    pan.connect(E.sfx);
    return pan;
  };

  // --- 1. 35mm movie camera mechanical reel whir (left, p = -0.58) ---
  const camOut = sfxPan(-0.58);
  for (let t = 0.04; t < duration - 0.2; t += 0.056) {
    const tickBuf = ctx.createBuffer(1, Math.floor(sr * 0.012), sr);
    const td = tickBuf.getChannelData(0);
    for (let i = 0; i < td.length; i++) td[i] = (E.rnd() * 2 - 1) * Math.exp(-i / (sr * 0.0022));
    const src = ctx.createBufferSource(); src.buffer = tickBuf;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2400 + (E.rnd() - 0.5) * 400; bp.Q.value = 3.2;
    const g = ctx.createGain(); g.gain.value = 0.045 * (1 - smooth(duration - 0.4, duration, t));
    src.connect(bp).connect(g).connect(camOut);
    src.start(t);
  }

  // --- 2. Redstone circuit crackle panning left -> right as signal races into the stove (0.05..1.00s) ---
  for (let i = 0; i < 16; i++) {
    const f = i / 15;
    const t = 0.05 + f * 0.90;
    const p = lerp(-0.55, 0.52, f);
    E.noise(t, 0.014, { f0: 2800 + (i % 4) * 550, type: 'bandpass', q: 2.4, gain: 0.075 + f * 0.045, a: 0.002, r: 0.032, p, out: E.sfx });
  }

  // --- 3. Stove hearth fire bed & ignition flare (right, p = +0.52) ---
  E.fire(0.0, duration - 0.25, { gain: 0.075, p: 0.52, out: E.amb });
  E.ignite(0.96, { gain: 0.34, p: 0.52, burn: Math.max(1.5, duration - 1.2) });

  // --- 4. Crisp wooden studio clapperboard SLAM + spark sizzle at t = 1.12s (right, p = +0.58) ---
  const clapOut = sfxPan(0.58);
  const clapBuf = ctx.createBuffer(1, Math.floor(sr * 0.07), sr);
  const cd = clapBuf.getChannelData(0);
  for (let i = 0; i < cd.length; i++) cd[i] = (E.rnd() * 2 - 1) * Math.exp(-i / (sr * 0.0065));
  for (const [freq, q, gain] of [[1350, 2.4, 0.48], [2950, 1.8, 0.32], [520, 1.6, 0.24]]) {
    const s = ctx.createBufferSource(); s.buffer = clapBuf;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = freq; bp.Q.value = q;
    const g = ctx.createGain(); g.gain.value = gain;
    s.connect(bp).connect(g).connect(clapOut);
    s.start(1.12);
  }
  // Spark burst sizzle right after the clapperboard hits
  for (let i = 0; i < 9; i++) {
    E.noise(1.13 + i * 0.035, 0.012, { f0: 4200 + (i % 3) * 900, type: 'bandpass', q: 1.8, gain: 0.07 * (1 - i / 10), a: 0.002, r: 0.04, p: 0.62, out: E.sfx });
  }

  // --- 5. Swirling floating blocks (stereo air swishes) & stone masonry locks (1.22..2.55s) ---
  for (const [t, p] of [[1.28, -0.45], [1.52, 0.42], [1.74, -0.35], [1.96, 0.38], [2.18, -0.25]]) {
    E.arrowBy(t, { gain: 0.14, p, fast: 0.85 });
  }
  const lockTimes = [1.28, 1.44, 1.62, 1.80, 1.98, 2.16, 2.34, 2.52];
  lockTimes.forEach((t, i) => {
    const p = ((i % 2 === 0 ? -1 : 1) * (0.28 - i * 0.025));
    E.noise(t, 0.025, { f0: 320 + (i % 3) * 85, type: 'lowpass', q: 0.9, gain: 0.16, a: 0.003, r: 0.07, p, pink: true, out: E.sfx });
    E.noise(t, 0.014, { f0: 1450 + (i % 4) * 220, type: 'bandpass', q: 1.5, gain: 0.09, a: 0.002, r: 0.045, p, out: E.sfx });
  });

  // --- 6. Lava-crack sizzle when BLOCKY (left) & STUDIO (right) appear around halfway (1.90..3.65s) ---
  for (let i = 0; i < 12; i++) {
    const t = 1.92 + i * 0.14;
    const p = (i & 1) ? 0.62 : -0.62;
    E.noise(t, 0.015, { f0: 3400 + (i % 3) * 700, type: 'bandpass', q: 2.0, gain: 0.045, a: 0.003, r: 0.04, p, out: E.sfx });
  }

  // --- 7. Cinematic Studio Orchestral Score (D major: anticipation -> lift -> noble studio fanfare) ---
  // Delicate harp-like plucks over the floating blocks
  for (const [t, n, p] of [[0.14, 'D4', -0.25], [0.36, 'F#4', -0.08], [0.58, 'A4', 0.10], [0.82, 'D5', 0.25]]) {
    E.pluck(t, n, { gain: 0.11, len: 1.1, bright: 0.65, p });
  }
  // Strings bed: D5 pedal -> warm G major lift -> lush triumphant D major 9 fanfare
  E.strings(0.0, 1.25, ['D2', 'A2', 'D3'], { gain: 0.065, a: 0.35, r: 0.45, bright: 0.55 });
  E.strings(1.18, 0.92, ['G2', 'D3', 'B3', 'G4'], { gain: 0.095, a: 0.28, r: 0.55, bright: 0.72 });
  E.strings(1.98, Math.max(1.2, duration - 2.15), ['D2', 'A2', 'D3', 'F#3', 'A3', 'E4', 'D5'], { gain: 0.125, a: 0.22, r: 0.65, bright: 0.85 });

  // Timpani swell into the heroic reveal beat at t = 2.02s
  for (let i = 0; i < 6; i++) {
    E.timpani(1.32 + i * 0.115, 'A2', { gain: 0.06 + i * 0.032, p: -0.15 + i * 0.05 });
  }
  E.timpani(2.02, 'D2', { gain: 0.36, p: 0 });
  E.timpani(2.03, 'A2', { gain: 0.24, p: 0.12 });

  // Noble 4-note French horn studio sonic signature (A3 -> B3 -> C#4 -> D4 + F#4 harmony)
  E.horn(1.26, 0.34, ['A3'], { gain: 0.13, a: 0.06, r: 0.14, p: -0.18 });
  E.horn(1.56, 0.28, ['B3'], { gain: 0.14, a: 0.05, r: 0.12, p: -0.06 });
  E.horn(1.80, 0.26, ['C#4'], { gain: 0.15, a: 0.04, r: 0.10, p: 0.06 });
  E.horn(2.02, Math.max(1.1, duration - 2.25), ['D4', 'F#4'], { gain: 0.17, a: 0.08, r: 0.55, p: 0.0 });

  // Subtle warm choir & golden studio bell chimes on the reveal
  E.choir(2.02, Math.max(1.0, duration - 2.25), ['A3', 'D4', 'F#4'], { gain: 0.045, a: 0.35, r: 0.55 });
  E.bell(2.04, 'D5', { gain: 0.11, p: -0.22 });
  E.bell(2.32, 'A5', { gain: 0.085, p: 0.22 });

  // Smooth master fade-out at the end so there is no abrupt cut
  const buffer = await ctx.startRendering();
  const fadeSamples = Math.floor(0.28 * sr);
  const startFade = Math.max(0, Math.floor(duration * sr) - fadeSamples);
  for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
    const data = buffer.getChannelData(ch);
    for (let i = startFade; i < data.length; i++) {
      const k = clamp(1 - (i - startFade) / fadeSamples);
      data[i] *= k * k;
    }
  }
  return { buffer, report: { silent: false, sweeps: E.sweeps } };
}

// 5x7 blocky voxel-pixel glyphs for "BLOCKY" and "STUDIO"
const BLOCKY_GLYPHS = {
  B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  C: ['01111', '10000', '10000', '10000', '10000', '10000', '01111'],
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
  Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  I: ['11111', '00100', '00100', '00100', '00100', '00100', '11111'],
};

/** Draw one blocky 3D-beveled glowing word at (x, y) on the 1280x720 overlay canvas. */
function drawBlockyWord(ink, word, x, y, { cell = 9, gap = 11, alpha = 1, glowPulse = 1 } = {}) {
  const step = 5 * cell + gap;
  const totalW = word.length * step - gap;
  const totalH = 7 * cell;
  ink.save();
  ink.globalAlpha = alpha;

  // Soft warm golden radial halo behind the word
  const cx = x + totalW * 0.5, cy = y + totalH * 0.5;
  const halo = ink.createRadialGradient(cx, cy, cell * 1.4, cx, cy, totalW * 0.72);
  halo.addColorStop(0, `rgba(255, 210, 88, ${(0.48 * glowPulse).toFixed(3)})`);
  halo.addColorStop(0.5, `rgba(255, 162, 42, ${(0.22 * glowPulse).toFixed(3)})`);
  halo.addColorStop(1, 'rgba(255, 130, 20, 0)');
  ink.fillStyle = halo;
  ink.fillRect(x - 52, y - 40, totalW + 104, totalH + 80);

  // Pass 1: 3D dark-bronze extruded block depth
  ink.fillStyle = '#4a2a0a';
  for (let li = 0; li < word.length; li++) {
    const g = BLOCKY_GLYPHS[word[li]]; if (!g) continue;
    const lx = x + li * step;
    for (let r = 0; r < 7; r++) for (let c = 0; c < 5; c++) if (g[r][c] === '1') {
      ink.fillRect(lx + c * cell + 3, y + r * cell + 4, cell, cell);
    }
  }

  // Pass 2: Bright glowing golden block faces (double-glow for vivid studio-logo bloom)
  ink.shadowColor = `rgba(255, 212, 84, ${(1.0 * glowPulse).toFixed(3)})`;
  ink.shadowBlur = 28 * glowPulse;
  for (let pass = 0; pass < 2; pass++) {
    for (let li = 0; li < word.length; li++) {
      const g = BLOCKY_GLYPHS[word[li]]; if (!g) continue;
      const lx = x + li * step;
      for (let r = 0; r < 7; r++) for (let c = 0; c < 5; c++) if (g[r][c] === '1') {
        const bx = lx + c * cell, by = y + r * cell;
        ink.fillStyle = r < 2 ? '#fff9d6' : r < 5 ? '#ffdc6e' : '#f2a82e';
        ink.fillRect(bx, by, cell - 0.5, cell - 0.5);
      }
    }
    ink.shadowBlur = 10 * glowPulse;
  }

  // Pass 3: Crisp pixel-block bevel highlights & dark edges (no shadow blur)
  ink.shadowBlur = 0;
  for (let li = 0; li < word.length; li++) {
    const g = BLOCKY_GLYPHS[word[li]]; if (!g) continue;
    const lx = x + li * step;
    for (let r = 0; r < 7; r++) for (let c = 0; c < 5; c++) if (g[r][c] === '1') {
      const bx = lx + c * cell, by = y + r * cell;
      ink.fillStyle = 'rgba(255, 255, 240, 0.88)';
      ink.fillRect(bx, by, cell - 0.5, 2);
      ink.fillRect(bx, by, 2, cell - 0.5);
      ink.fillStyle = 'rgba(110, 56, 12, 0.55)';
      ink.fillRect(bx, by + cell - 2, cell - 0.5, 1.5);
      ink.fillRect(bx + cell - 2, by, 1.5, cell - 0.5);
    }
  }
  ink.restore();
}

/** Film overlay: reveals blocky glowing "BLOCKY" (top-left) and "STUDIO" (top-right) at the end of the animation. */
export function drawStudioLogoOverlay(ink, t, { duration = 4.0 } = {}) {
  const reveal = smooth(duration - 1.45, duration - 0.80, t);
  if (reveal <= 0.004) return;
  const pulse = 0.92 + 0.12 * Math.sin((t - (duration - 1.45)) * 5.2);
  const cell = 9, gap = 11;
  const wordW = 6 * (5 * cell + gap) - gap;
  const slide = (1 - reveal) * 14;
  drawBlockyWord(ink, 'BLOCKY', 56 - slide, 88, { cell, gap, alpha: reveal, glowPulse: pulse });
  drawBlockyWord(ink, 'STUDIO', 1280 - 56 - wordW + slide, 88, { cell, gap, alpha: reveal, glowPulse: pulse });
}
