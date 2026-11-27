// Skill test for film/guides/HORSE_RIDING.md & ARCHERY.md, reproducing outputs/references/horse-archery (*Mounts of Mayhem*):
//   - Genuine gameHorse() models with 0.75 rad gallop pair phase offset (never beast({ kind: 'horse' }))
//   - Walk -> Canyon Husk ambush bow draw/anchor/release -> 120 deg whip -> arrowCam side & tail-POV -> 55 m/s arrows
//   - Diamond-armored white horse full gallop (side-on study, receding 3/4 with sand thuds & glance, shoulder close-up, hoof close-up)
//   - Mounted archery on galloping dark horse -> shield catch with persistent quivering arrow (attachStuckArrow)
//   - Opposing cavalry cross-pass saddle knock-off (riderless chestnut horse runs on) -> side-by-side gallop clash -> braking stop & rear
import * as T from 'three';
import { BLOCKS as B } from '../../blocks.js';
import { HORSE_ARCHERY_STORY as story } from './horseArcheryStory.js';
import { createStage, meshWorld, addSkyAndHorizon, applyLook, rand } from '../claudeStage.js';
import { clamp, ease, lerp } from '../claudeActors.js';
import { createDirector, v, whipCam, arrowCam } from '../claudeDirector.js';
import { EXPRESSIONS } from '../claudeFace.js';
import { poseFigure, part } from '../ironFigure.js';
import { gameHorse, horseGait } from '../cineHorse.js';
import { CAST_KIT, bow, spear } from '../brokenCastGemini4.js';
import { createMinecraftSword, createMinecraftShield } from '../minecraftWeapons.js';
import { hitStop, impactCam } from '../cineCamera.js';
import { createBake } from '../cineBake.js';
import { createBladeSmears, createBoltStreaks, attachStuckArrow } from '../cineBattleFx.js';
import { route } from '../cineGait.js';
import { archeryChecker, claimChecker, stillness, storySheets } from '../cineStory.js';
import { createEpicSound } from '../epicSound.js';
import { wavBase64 } from '../claudeSound.js';

const { person } = CAST_KIT;
const EAST = -Math.PI / 2;
const smooth = (a, b, x) => ease(clamp((x - a) / (b - a)));

// ------------------------------------------------------------------ set: Badlands Canyon (chunks=6 -> x=-96..111, floor x=-74..106)
const GY = 3;
const stage = await createStage({ seed: 421, chunks: 6, cine: true });
const { scene, put, fill } = stage;

const TERR_BANDS = [
  B.TERRACOTTA,
  B.ORANGE_TERRACOTTA,
  B.RED_TERRACOTTA,
  B.TERRACOTTA,
  B.YELLOW_TERRACOTTA,
  B.WHITE_TERRACOTTA,
  B.BROWN_TERRACOTTA,
];

for (let x = -74; x <= 106; x++) {
  for (let z = -18; z <= 18; z++) {
    const inLane = Math.abs(z) <= 8;
    put(x, 0, z, B.TERRACOTTA);
    put(x, 1, z, B.RED_SANDSTONE);
    const floorBlk = inLane
      ? (rand(x, z, 2) < 0.14 ? B.RED_SANDSTONE : B.RED_SAND)
      : (rand(x, z, 4) < 0.25 ? B.TERRACOTTA : B.RED_SAND);
    put(x, 2, z, floorBlk);
    fill(x, 3, z, x, 16, z, B.AIR);
    if (!inLane && Math.abs(z) <= 10 && rand(x, z, 7) < 0.035) {
      if (B.DEAD_BUSH) put(x, 3, z, B.DEAD_BUSH);
    }
  }
}

// Raised sandstone ridge shelf for the ambush Husk archer at x = -65..-60, z = 4..7 (top y = 4)
const HUSK_POS = [-62.0, 5.2];
fill(-65, 3, 4, -60, 3, 7, B.RED_SANDSTONE);

// Striped Badlands mesa spires along both flanks (z <= -11 or z >= 11) so arrowCam & gallop tracking blur dramatic mesas past!
const MESA_SPOTS = [
  [-56, -14, 10, 2], [-44, 14, 11, 2], [-30, -13, 12, 2], [-16, 13, 9, 2],
  [-2, -14, 13, 2],  [12, 14, 10, 2],  [28, -13, 12, 2],  [42, 13, 11, 2],
  [58, -14, 13, 2],  [74, 14, 10, 2],  [90, -13, 12, 2],  [102, 13, 9, 2],
];
for (const [mx, mz, mh, mr] of MESA_SPOTS) {
  for (let dy = 0; dy < mh; dy++) {
    const r = dy > mh - 3 ? Math.max(0, mr - 1) : mr;
    const blk = TERR_BANDS[(dy + Math.abs(mx)) % TERR_BANDS.length];
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        if (Math.abs(dx) + Math.abs(dz) <= r * 1.45) {
          put(mx + dx, GY + dy, mz + dz, blk);
        }
      }
    }
  }
  if (B.CACTUS && Math.abs(mz) >= 13) {
    const cx = mx + 3, cz = mz > 0 ? mz - 3 : mz + 3;
    put(cx, GY, cz, B.CACTUS);
    put(cx, GY + 1, cz, B.CACTUS);
  }
}
// Foreground desert cacti along side-on gallop shot track (z = 6 at x = 38..68 -> whips cleanly across lens!)
for (const cx of [38, 48, 58, 68]) {
  if (B.CACTUS) {
    put(cx, GY, 6, B.CACTUS);
    put(cx, GY + 1, 6, B.CACTUS);
  }
}

meshWorld(stage, { surfaces: { pbr: true } });
const groundAt = (x, z) => (x >= -65.6 && x <= -59.4 && z >= 3.4 && z <= 7.6 ? GY + 1 : GY);
Object.assign(
  stage,
  addSkyAndHorizon(stage, [
    [15, -180, 0, 1, 16, 0x9c7258, 2],
    [160, 0, 1, 0, 16, 0xb08462, 4],
    [-130, 0, 1, 0, 16, 0xa87654, 6],
    [15, 180, 0, -1, 16, 0x966e56, 8],
  ]),
  { groundAt },
);

// ------------------------------------------------------------------ Helper meshes (fletched trailer arrows + drawn bow strings)
function buildTrailerArrow() {
  const g = new T.Group();
  part(g, [0.036, 0.036, 0.98], [0, 0, 0], '#8b5a2b');
  part(g, [0.095, 0.036, 0.14], [0, 0, -0.52], '#525864', { metalness: 0.7 });
  part(g, [0.055, 0.036, 0.08], [0, 0, -0.60], '#68707e', { metalness: 0.75 });
  part(g, [0.18, 0.016, 0.24], [0, 0, 0.42], '#f4f6fa');
  part(g, [0.016, 0.18, 0.24], [0, 0, 0.42], '#e6eaf2');
  return g;
}

function attachBowWithStrings(fig) {
  const bowG = bow(fig.handL, '#5b3416', false);
  const staticStr = bowG.children[bowG.children.length - 1];
  const strMat = new T.MeshStandardMaterial({ color: '#e8e0cc', roughness: 0.65 });
  const segGeo = new T.BoxGeometry(0.014, 1, 0.014);
  const drawn = [0, 1].map(() => {
    const m = new T.Mesh(segGeo, strMat);
    m.visible = false;
    bowG.add(m);
    return m;
  });
  return { bowG, staticStr, drawn };
}

// ------------------------------------------------------------------ Cast (EVERY horse is gameHorse() from cineHorse.js!)
const heroHorse = gameHorse({ name: 'heroHorse', coat: 0, marking: 0, scale: 1.12, saddle: true, bridle: true, armour: true });
heroHorse.model.armorMesh.material.color.set(0x4be4d8); // Cyan Diamond Horse Armor
heroHorse.model.headArmorMesh.visible = true;

const darkHorse = gameHorse({ name: 'darkHorse', coat: 6, marking: 1, scale: 1.12, saddle: true, bridle: true, armour: false });
const chestnutHorse = gameHorse({ name: 'chestnutHorse', coat: 2, marking: 2, scale: 1.12, saddle: true, bridle: true, armour: true });

const alex = person({
  name: 'alex',
  skin: '#e0aa84',
  robe: '#2a2632',
  front: g => {
    CAST_KIT.worn('#2a2632', 4, 0.08)(g);
    g.r(0.36, 0.0, 0.28, 0.14, '#e0aa84');
    g.r(0.18, 0.14, 0.64, 0.08, '#4a4e5a');
    CAST_KIT.belt('#1d1924', '#727888', 0.85)(g);
  },
  skirt: ['#2e5232', 0.22],
  legs: '#323644',
  boot: '#22242c',
  sleeve: '#2d323e',
  cuff: '#e0aa84',
  hair: '#df6b24',
  wide: 0.48,
  face: { iris: '#2a7c3a', brow: '#944218', hair: ['#df6b24', 5], lip: '#b6745c' },
  extras: fig => {
    part(fig.head, [0.16, 0.42, 0.12], [0.22, 0.12, 0.14], '#df6b24');
    fig.props.shield = createMinecraftShield(fig.handL, { width: 0.58, height: 0.88, gripGap: 0.125 });
  },
});
alex.props.sword = await createMinecraftSword(alex.handR, 'diamond_sword', { length: 1.0, depth: 0.06, metalness: 0.35, roughness: 0.32 });

const husk = person({
  name: 'husk',
  skin: '#9e8865',
  robe: '#74634b',
  front: CAST_KIT.worn('#74634b', 5, 0.14),
  legs: '#5e503c',
  boot: '#433829',
  sleeve: '#74634b',
  hair: '#524433',
  face: { iris: '#2e261c', brow: '#3a3022', hair: ['#524433', 2], lip: '#4e4232' },
});
const huskRig = attachBowWithStrings(husk);

const raiderBow = person({
  name: 'raiderBow',
  skin: '#c48f68',
  robe: '#662826',
  front: CAST_KIT.belt('#3b2416', '#c8a042', 0.82),
  legs: '#382a20',
  boot: '#241a14',
  sleeve: '#662826',
  hair: '#1e1814',
  face: { iris: '#382018', brow: '#1e1814', hair: ['#1e1814', 3], lip: '#8a5844' },
  extras: fig => {
    fig.props.chestSword = part(fig.chest, [0.06, 0.68, 0.08], [0.26, 0.02, 0.2], '#8e96a2', { metalness: 0.7 }, [0.2, 0, -0.3]);
  },
});
const raiderRig = attachBowWithStrings(raiderBow);
raiderBow.props.sword = await createMinecraftSword(raiderBow.handR, 'iron_sword', { length: 0.94, depth: 0.056 });
raiderBow.props.sword.visible = false;

const raiderSpear = person({
  name: 'raiderSpear',
  skin: '#be8a64',
  robe: '#4b505c',
  front: CAST_KIT.worn('#4b505c', 4, 0.1),
  legs: '#343844',
  boot: '#22242c',
  sleeve: '#4b505c',
  hair: '#221c18',
  face: { iris: '#283040', brow: '#1c1814', hair: ['#221c18', 4], lip: '#885844' },
  extras: fig => {
    part(fig.head, [0.58, 0.24, 0.58], [0, 0.2, 0], '#6c727e', { metalness: 0.65 });
    fig.props.spear = spear(fig.handR, 2.25, '#dce2ea');
    fig.props.shield = createMinecraftShield(fig.handL, { width: 0.56, height: 0.84, gripGap: 0.125, plankColor: '#4e2b20', trimColor: '#9aa4b2' });
  },
});

const arrow1 = buildTrailerArrow();
const arrow2 = buildTrailerArrow();
const arrow1Near = buildTrailerArrow();
scene.add(arrow1, arrow2, arrow1Near);

const alexShieldArrow = buildTrailerArrow();
// Shorten rear overhang behind tip inside the plank so tip embeds cleanly in oak wood without poking out back; white feathers project out front!
alexShieldArrow.scale.set(1.15, 1.15, 0.85);
const updateStuckShieldArrow = attachStuckArrow(alex.props.shield, alexShieldArrow, {
  at: [0.04, -0.62, -0.02],
  rot: [Math.PI / 2 - 0.06, 0.04, 0],
  tHit: 14.00,
  until: 26.0,
});

const cast = [heroHorse, alex, husk, darkHorse, raiderBow, chestnutHorse, raiderSpear];
for (const a of cast) scene.add(a);

// ------------------------------------------------------------------ Routes (path drives the body inside x=-72..104)
const heroRouteEast = route([
  [0.00, -24.0, 0.3],
  [2.50, -14.0, 0.3],
  [4.65, +4.7,  0.3],
  [6.20, +21.0, 0.3],
  [9.85, +59.0, 0.3],
  [12.60, +76.0, 1.0],
  [13.60, +86.0, 1.2],
  [13.97, +90.0, 1.2],
  [16.19, +102.0, 1.2],
], { leg: heroHorse, accel: 1.0 });

const heroRouteWest = route([
  [16.20, +62.0, 1.3],
  [18.75, +36.0, 1.3],
  [20.55, +16.0, 1.3],
  [21.65, +4.0,  1.3],
  [22.60, -3.5,  1.3],
], { leg: heroHorse, accel: 0.9 });

const darkWalk = route([
  [0.00, -70.0, -1.6],
  [1.55, -67.5, -1.6],
], { leg: darkHorse, accel: 0.4 });

const darkChaseEast = route([
  [11.40, +47.0, -2.0],
  [12.60, +59.0, -2.0],
  [13.55, +69.0, -2.0],
  [16.19, +94.0, -2.0],
], { leg: darkHorse, accel: 0.8 });

const darkDuelWest = route([
  [19.70, +26.5, -1.1],
  [20.55, +17.5, -1.1],
  [21.75, +5.0,  -1.1],
  [25.00, -19.0, -1.1],
], { leg: darkHorse, accel: 0.9 });

const chestnutEast = route([
  [16.20, +8.0,  -1.2],
  [18.75, +35.5, -1.2],
  [22.50, +68.0, -1.2],
], { leg: chestnutHorse, accel: 0.9 });

function rideOnHorse(h, rider, w, t, riderQ = {}, horseQ = {}) {
  const gy = groundAt(w.x, w.z);
  h.visible = true;
  h.poseFn(h, { ...w, y: gy, ...horseQ });
  h.updateMatrixWorld(true);
  if (rider) {
    rider.visible = true;
    const g = horseGait(w.phase ?? 0, w.stride ?? 0, w.run ?? 0);
    const lean = horseQ.rear ? 0.24 * horseQ.rear : 0.08 + 0.14 * g.trot + 0.42 * g.gallop;
    poseFigure(rider, {
      x: h.userData.seatX ?? w.x,
      z: h.userData.seatZ ?? w.z,
      yaw: w.yaw,
      y: h.position.y,
      sit: true,
      seat: (h.userData.seatY ?? gy + 1.43) - (horseQ.rear ? 0 : g.lift * 0.45),
      ride: true,
      legLz: -0.42,
      legRz: 0.42,
      lean,
      headPitch: -lean * 0.65,
      armL: [0.95 + 0.48 * g.gallop, -0.15, 0],
      armR: [0.95 + 0.48 * g.gallop, 0.15, 0],
      elbowL: 0.85 - 0.25 * g.gallop,
      elbowR: 0.85 - 0.25 * g.gallop,
      breathe: t,
      ...riderQ,
    });
  }
}

// ------------------------------------------------------------------ Bow Solver (ARCHERY.md §1 & §4)
const UP = new T.Vector3(0, 1, 0), NEGZ = new T.Vector3(0, 0, -1), M4 = new T.Matrix4(), QW = new T.Quaternion(), QP = new T.Quaternion(), WP = new T.Vector3(), WQ = new T.Vector3();

function solveRiderOrArcherBow(fig, basePose, targetWorld) {
  const P = new T.Vector3(), Q = new T.Vector3();
  const at3 = (o, out) => { fig.updateMatrixWorld(true); return o.getWorldPosition(out); };
  poseFigure(fig, basePose);
  const head = at3(fig.head, new T.Vector3());
  const dir = targetWorld.clone().sub(head).normalize();
  const flat = v(dir.x, 0, dir.z).normalize();
  const anchor = head.clone().add(v(0, 0.12, 0)).addScaledVector(flat, 0.15);
  const d = targetWorld.clone().sub(anchor).normalize();
  const bowHand = anchor.clone().addScaledVector(d, 0.68);
  const nock = bowHand.clone().addScaledVector(d, -0.10);

  let armL0 = [1.4, -0.25, 0], elbowL0 = 0.1;
  function solve(armKey, elbowKey, handObj, foreObj, goal, start, elbowLevel) {
    let x = [...start];
    const cost = p => {
      poseFigure(fig, {
        ...basePose,
        [armKey]: [p[0], p[1], p[2]],
        [elbowKey]: p[3],
        ...(armKey === 'armR' ? { armL: armL0, elbowL: elbowL0 } : {}),
      });
      let c = at3(handObj, P).distanceToSquared(goal);
      if (elbowLevel) {
        const e = at3(foreObj, Q);
        c += 0.45 * (e.y - goal.y) ** 2 + 0.3 * Math.max(0, e.clone().sub(anchor).dot(d)) ** 2;
      }
      return c;
    };
    let best = cost(x);
    for (let step = 0.45; step > 0.004; step *= 0.6) {
      for (let it = 0; it < 6; it++) {
        let moved = false;
        for (let i = 0; i < 4; i++) {
          for (const s of [-1, 1]) {
            const y = [...x];
            y[i] += s * step;
            const c = cost(y);
            if (c < best) { best = c; x = y; moved = true; }
          }
        }
        if (!moved) break;
      }
    }
    return { arm: [x[0], x[1], x[2]], elbow: x[3] };
  }

  const L = solve('armL', 'elbowL', fig.handL, fig.foreL, bowHand, [1.45, -0.2, 0, 0.08], false);
  armL0 = L.arm; elbowL0 = L.elbow;
  const R0 = solve('armR', 'elbowR', fig.handR, fig.foreR, nock, [1.45, 0.1, 0, 0.55], false);
  const R1 = solve('armR', 'elbowR', fig.handR, fig.foreR, anchor, [1.5, 0.55, 0, 2.2], true);
  return { L, R0, R1, anchor, bowHand, d };
}

function aimBowRig(rig, d, nockWorld) {
  const { bowG, staticStr, drawn } = rig;
  if (!d) {
    bowG.quaternion.identity();
    if (staticStr) staticStr.visible = true;
    for (const s of drawn) s.visible = false;
    return;
  }
  const z = d.clone().negate(), x = UP.clone().cross(z).normalize(), y = z.clone().cross(x).normalize();
  M4.makeBasis(x, y, z); QW.setFromRotationMatrix(M4);
  bowG.parent.getWorldQuaternion(QP);
  bowG.quaternion.copy(QP.invert().multiply(QW));
  bowG.updateMatrixWorld(true);
  if (staticStr) staticStr.visible = !nockWorld;
  for (const s of drawn) s.visible = Boolean(nockWorld);
  if (!nockWorld) return;
  const n = bowG.worldToLocal(nockWorld.clone());
  [-1, 1].forEach((s, i) => {
    const tip = v(0, s * 0.54, 0.117), m = drawn[i], dl = n.clone().sub(tip);
    m.position.copy(tip).addScaledVector(dl, 0.5);
    m.scale.set(1, dl.length(), 1);
    m.quaternion.setFromUnitVectors(UP, dl.normalize());
  });
}

// Arrow 1: Husk at (-62, 5.2) -> sand impact at (+21.0, 0.9) (83.2 m / 1.55 s = 53.7 m/s!)
// Left shoulder (-X, bow arm armL) faces target by offsetting yaw -0.70 rad + twist -0.30 rad (classic archery line!).
const HUSK_REL = 4.65, HUSK_HIT = 6.20;
const HUSK_AIM_Y = GY + 1.45;
const HUSK_BASE = {
  x: HUSK_POS[0], z: HUSK_POS[1], y: groundAt(...HUSK_POS),
  yaw: Math.atan2(-(21.0 - HUSK_POS[0]), -(0.9 - HUSK_POS[1])) - 0.70,
  twist: -0.30, lean: 0.02, headYaw: 0.70, headPitch: 0.04,
};
const HUSK_SOLVE = solveRiderOrArcherBow(husk, HUSK_BASE, v(21.0, HUSK_AIM_Y, 0.9));

// Arrow 2: Raider on Dark Horse (13.55 s) -> Alex turns torso & shield back-left and catches it at (14.00 s -> 0.45 s for ~21.5 m = 48 m/s!)
const RAIDER_REL = 13.55, RAIDER_HIT = 14.00;
const raiderAtRel = darkChaseEast(RAIDER_REL);
const heroAtRel = heroRouteEast(RAIDER_HIT);
rideOnHorse(darkHorse, raiderBow, raiderAtRel, RAIDER_REL);
const RAIDER_REL_BASE = {
  x: darkHorse.userData.seatX ?? raiderAtRel.x, z: darkHorse.userData.seatZ ?? raiderAtRel.z, yaw: raiderAtRel.yaw, y: darkHorse.position.y,
  sit: true, seat: darkHorse.userData.seatY, ride: true,
  legLz: -0.42, legRz: 0.42, lean: 0.42, twist: -0.26, headYaw: -0.24, headPitch: -0.22,
};
const RAIDER_SOLVE = solveRiderOrArcherBow(raiderBow, RAIDER_REL_BASE, v(heroAtRel.x, GY + 2.15, heroAtRel.z + 0.2));

const mixArm = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2] ?? 0, b[2] ?? 0, k)];
function bowHandsPose(solve, t, tRaise, tDraw, tAnchor, tRel, baseTwist, baseHeadYaw) {
  const rest = { armL: [0.35, -0.12, 0], elbowL: 0.35, armR: [0.3, 0.12, 0], elbowR: 0.5 };
  const raise = ease(clamp((t - tRaise) / (tDraw - tRaise)));
  const draw = ease(clamp((t - tDraw) / (tAnchor - tDraw)));
  const lower = ease(clamp((t - tRel - 0.38) / 0.55));
  const snap = clamp((t - tRel) / 0.08);
  const br = t >= tAnchor && t < tRel ? Math.sin(t * 7.5) * 0.012 : 0;
  let armL = mixArm(rest.armL, solve.L.arm, raise), elbowL = lerp(rest.elbowL, solve.L.elbow, raise);
  let armR = draw > 0 ? mixArm(solve.R0.arm, solve.R1.arm, draw) : mixArm(rest.armR, solve.R0.arm, raise);
  let elbowR = draw > 0 ? lerp(solve.R0.elbow, solve.R1.elbow, draw) : lerp(rest.elbowR, solve.R0.elbow, raise);
  if (t >= tRel) {
    armR = mixArm(solve.R1.arm, [solve.R1.arm[0] + 0.25, solve.R1.arm[1] + 0.45, solve.R1.arm[2]], snap);
    elbowR = lerp(solve.R1.elbow, solve.R1.elbow - 0.5, snap);
    armL = mixArm(armL, rest.armL, lower); elbowL = lerp(elbowL, rest.elbowL, lower);
    armR = mixArm(armR, rest.armR, lower); elbowR = lerp(elbowR, rest.elbowR, lower);
  }
  const on = t >= tRel ? 1 - lower : raise;
  return {
    armL: [armL[0] + br, armL[1], armL[2]], elbowL,
    armR, elbowR,
    twist: baseTwist * on,
    headYaw: baseHeadYaw * on,
  };
}

function arrow1State(t) {
  const to = v(21.0, GY + 0.05, 0.9);
  const from = HUSK_SOLVE.anchor.clone().addScaledVector(HUSK_SOLVE.d, 0.42);
  const d = to.clone().sub(from).normalize();
  const speed = from.distanceTo(to) / (HUSK_HIT - HUSK_REL);
  if (t < HUSK_REL) return { pos: from.clone(), vel: d.clone().multiplyScalar(speed), dir: d, inFlight: false };
  const k = clamp((t - HUSK_REL) / (HUSK_HIT - HUSK_REL));
  const pos = from.clone().lerp(to, k);
  pos.y += Math.sin(k * Math.PI) * 0.72;
  return { pos, vel: d.clone().multiplyScalar(speed), dir: d, inFlight: k < 1 };
}

function arrow2State(t) {
  const from = RAIDER_SOLVE.anchor.clone().addScaledVector(RAIDER_SOLVE.d, 0.42);
  const to = v(heroAtRel.x, GY + 2.10, heroAtRel.z + 0.2);
  const d = to.clone().sub(from).normalize();
  const speed = from.distanceTo(to) / (RAIDER_HIT - RAIDER_REL);
  if (t < RAIDER_REL) return { pos: from.clone(), vel: d.clone().multiplyScalar(speed), dir: d, inFlight: false };
  const k = clamp((t - RAIDER_REL) / (RAIDER_HIT - RAIDER_REL));
  return { pos: from.clone().lerp(to, k), vel: d.clone().multiplyScalar(speed), dir: d, inFlight: k < 1 };
}

const arrow1Pos = t => arrow1State(t).pos;
const arrow1Vel = t => arrow1State(t).vel;

const streaks = createBoltStreaks(scene, { max: 16, color: 0xfff8e4, opacity: 0.62 });
const smears = createBladeSmears(scene, { max: 6, opacity: 0.72 });

// ------------------------------------------------------------------ Director (explicit .visible on active cast every frame!)
// CAMERA_SHOTS.md: reserve shake/punch/hitStop for actual shield/weapon impacts (zero start-of-motion tremor!)
const IMPACTS = [
  { t: HUSK_HIT,   weight: 1, res: 'hit', at: [21.0, GY + 0.2, 0.9], dir: [1, -0.5, 0], shake: 0, punch: 0, roll: 0, stop: 0 },
  { t: 6.75,       weight: 1, res: 'hit', at: [26.8, GY + 0.1, 1.3], dir: [1, -0.6, 0], shake: 0, punch: 0, stop: 0 },
  { t: RAIDER_HIT, weight: 2, res: 'block', to: 'alex', at: [heroAtRel.x, GY + 2.1, heroAtRel.z], dir: [0.8, 0, 0.5], hero: true, stop: 2 / 24, shake: 0.16, punch: 0.05, roll: 0.022 },
  { t: 18.75,      weight: 3, res: 'launch', by: 'alex', to: 'raiderSpear', at: [35.8, GY + 1.9, 0.1], dir: [1, 0.35, -0.4], hero: true, stop: 3 / 24, shake: 0.30, punch: 0.075, roll: 0.038 },
  { t: 19.65,      weight: 2, res: 'hit', to: 'raiderSpear', at: [38.7, GY + 0.2, -1.5], dir: [0, -1, 0], felt: true, shake: 0.16, punch: 0.04, roll: 0.02, stop: 0 },
  { t: 20.55,      weight: 2, res: 'parry', by: 'alex', to: 'raiderBow', at: [16.8, GY + 2.0, 0.1], dir: [0, -0.2, -1], hero: true, stop: 2 / 24, shake: 0.18, punch: 0.05, roll: 0.02 },
];
const bodyTime = hitStop(IMPACTS, { catchUp: 0.72 });

function directAll(t) {
  const hs = bodyTime(t);
  streaks.begin();
  smears.begin();

  // 1. Husk ambush archer on ridge (-62, 5.2)
  husk.visible = true;
  const huskBowP = bowHandsPose(HUSK_SOLVE, hs, 2.25, 2.95, 3.85, HUSK_REL, HUSK_BASE.twist, HUSK_BASE.headYaw);
  poseFigure(husk, { ...HUSK_BASE, ...huskBowP, breathe: hs });
  husk.updateMatrixWorld(true);
  const huskStrHand = husk.handR.getWorldPosition(WP).clone();
  const huskBowHand = husk.handL.getWorldPosition(WQ).clone();
  if (hs >= 2.25 && hs < HUSK_REL + 0.9) {
    aimBowRig(huskRig, HUSK_SOLVE.d, hs >= 2.95 && hs < HUSK_REL ? huskStrHand : null);
  } else {
    aimBowRig(huskRig, null, null);
  }
  const hExpr = hs >= 3.8 && hs < HUSK_REL + 0.2 ? 'fierce' : 'stern';
  husk.face?.set(EXPRESSIONS[hExpr]);

  // Arrow 1
  arrow1.visible = hs >= 2.15;
  if (hs >= 2.15 && hs < 2.95) {
    const dirPre = v(Math.cos(-HUSK_BASE.yaw - 0.35), -0.35, Math.sin(-HUSK_BASE.yaw - 0.35)).normalize();
    arrow1.position.copy(huskStrHand).addScaledVector(dirPre, 0.32);
    arrow1.quaternion.setFromUnitVectors(NEGZ, dirPre);
  } else if (hs >= 2.95 && hs < HUSK_REL) {
    const dLive = huskBowHand.clone().sub(huskStrHand);
    const dn = dLive.lengthSq() > 0.01 ? dLive.normalize() : HUSK_SOLVE.d;
    arrow1.position.copy(huskStrHand).addScaledVector(dn, 0.42);
    arrow1.quaternion.setFromUnitVectors(NEGZ, dn);
  } else if (hs >= HUSK_REL) {
    const st1 = arrow1State(hs);
    arrow1.position.copy(st1.pos);
    arrow1.quaternion.setFromUnitVectors(NEGZ, st1.dir);
    if (st1.inFlight) {
      streaks.show([st1.pos.x, st1.pos.y, st1.pos.z], [st1.vel.x, st1.vel.y, st1.vel.z], { length: 2.8, alpha: 0.75 });
    }
  }

  // Secondary atmospheric canyon arrow thudding beside hooves at 6.75 s
  const nArrK = clamp((hs - 6.45) / 0.30);
  arrow1Near.visible = hs >= 6.45 && hs < 10.5;
  if (arrow1Near.visible) {
    const pA = v(12.0, GY + 2.8, 4.2), pB = v(26.8, GY + 0.05, 1.3);
    const dN = pB.clone().sub(pA).normalize();
    arrow1Near.position.copy(pA).lerp(pB, nArrK);
    arrow1Near.quaternion.setFromUnitVectors(NEGZ, dN);
    if (nArrK < 1) streaks.show([arrow1Near.position.x, arrow1Near.position.y, arrow1Near.position.z], [dN.x * 50, dN.y * 50, dN.z * 50], { length: 2.0 });
  }

  // 2. Hero White Horse & Alex
  const isWest = hs >= 16.20;
  const hw = isWest ? heroRouteWest(Math.min(hs, 22.60)) : heroRouteEast(hs);
  const rearAmt = hs >= 22.60 ? ease(clamp((hs - 22.60) / 0.85)) * (1 - 0.12 * smooth(23.5, 24.8, hs)) : 0;
  const brakeLean = hs >= 21.65 && hs < 22.60 ? -0.26 * Math.sin(clamp((hs - 21.65) / 0.95) * Math.PI) : 0;

  let alexQ = {
    wristL: [-0.72, 0.22, -0.18],
    wristR: [-1.42, 0.12, -0.12],
    armR: [0.85, 0.25, 0], elbowR: 0.85,
    armL: [1.15, -0.32, 0], elbowL: 1.05,
  };
  if (hs >= 6.75 && hs <= 7.85) {
    const gk = Math.sin(clamp((hs - 6.75) / 1.1) * Math.PI);
    alexQ.headYaw = 0.95 * gk;
    alexQ.headPitch = -0.22 * gk;
    alexQ.lean = 0.52 + 0.15 * gk;
  } else if (hs >= 12.60 && hs <= 14.60) {
    // Turn cleanly back-left in the saddle (+twist / +headYaw -> -X,-Z pursuing Raider!) BEFORE release so viewer watches Alex turn & raise her shield into the shot!
    const up = smooth(12.85, 13.50, hs);
    const down = 1 - smooth(14.12, 14.60, hs);
    const turnK = hs < 13.8 ? up : down;
    alexQ.twist = 1.32 * turnK;
    alexQ.headYaw = 0.58 * turnK;
    alexQ.armL = [lerp(1.15, 1.38, turnK), -0.18, -0.28 * turnK];
    alexQ.elbowL = lerp(1.05, 0.85, turnK);
    alexQ.wristL = [-0.78, 0.28, -0.20];
    alexQ.lean = lerp(0.42, 0.16, turnK);
  } else if (hs >= 18.25 && hs <= 19.25) {
    const cu = clamp((hs - 18.25) / 0.50);
    const rev = clamp((hs - 18.75) / 0.40);
    const sw = hs < 18.75 ? smooth(0, 1, cu) : 1 - smooth(0, 1, rev);
    alexQ.twist = lerp(0.15, 0.65, sw);
    alexQ.armR = [lerp(1.4, 2.3, cu < 0.7 ? cu : 1 - rev), 0.35 * (1 - sw), 0];
    alexQ.elbowR = 0.25;
    alexQ.wristR = [-1.58, 0.15, -0.22];
  } else if (hs >= 20.15 && hs <= 21.05) {
    const pk = Math.sin(clamp((hs - 20.15) / 0.90) * Math.PI);
    alexQ.twist = 0.42 * pk;
    alexQ.armR = [1.85, -0.35, 0];
    alexQ.elbowR = 0.55;
    alexQ.wristR = [-1.25, 0.25, -0.45];
  } else if (hs >= 22.60) {
    alexQ.armR = [lerp(0.85, 2.65, rearAmt), 0.35, 0];
    alexQ.elbowR = lerp(0.85, 0.28, rearAmt);
    alexQ.wristR = [-1.35, 0.1, -0.15];
    alexQ.armL = [0.65, -0.45, 0];
    alexQ.elbowL = 0.72;
    alexQ.wristL = [-0.35, 0.25, -0.15];
    alexQ.lean = -0.15 * rearAmt;
  }

  rideOnHorse(heroHorse, alex, hw, hs, { ...alexQ, ...(brakeLean ? { lean: brakeLean } : {}) }, { rear: rearAmt, breathe: hs });
  alex.updateMatrixWorld(true);
  updateStuckShieldArrow(hs);
  alex.face?.set(EXPRESSIONS[hs >= 18.3 && hs < 21.1 ? 'fierce' : hs >= 22.6 ? 'determined' : 'stern']);
  if (hs >= 18.62 && hs <= 18.88) {
    const sm = smears.show(alex, { move: 'slash', k: clamp((hs - 18.62) / 0.26), weight: 3 }, { color: 0xbef6ff, scale: 1.15 });
    if (sm) sm.position.y += 1.4;
  }

  // 3. Dark Brown Horse + Raider Bow/Sword
  if (hs < 11.40) {
    const dw = darkWalk(Math.min(hs, 1.55));
    if (hs < 1.8) {
      rideOnHorse(darkHorse, null, dw, hs, {}, { breathe: hs });
    }
    raiderBow.visible = false;
  } else if (hs < 16.20) {
    const dw = darkChaseEast(hs);
    raiderRig.bowG.visible = true;
    raiderBow.props.sword.visible = false;
    const rbP = bowHandsPose(RAIDER_SOLVE, hs, 12.25, 12.75, 13.25, RAIDER_REL, RAIDER_REL_BASE.twist, RAIDER_REL_BASE.headYaw);
    rideOnHorse(darkHorse, raiderBow, dw, hs, { ...rbP, headPitch: -0.22 }, { breathe: hs });
  } else if (hs >= 19.70) {
    const dw = darkDuelWest(hs);
    raiderRig.bowG.visible = false;
    raiderBow.props.sword.visible = true;
    const ck = hs >= 20.15 && hs <= 21.05 ? Math.sin(clamp((hs - 20.15) / 0.90) * Math.PI) : 0;
    rideOnHorse(darkHorse, raiderBow, dw, hs, {
      twist: -0.45 * ck,
      armR: [1.45 + 0.65 * ck, 0.25, 0],
      elbowR: 0.45,
      wristR: [-1.45, -0.2, 0.4],
    }, { breathe: hs });
  } else {
    darkHorse.visible = false;
    raiderBow.visible = false;
  }
  raiderBow.updateMatrixWorld(true);
  const rStrHand = raiderBow.handR.getWorldPosition(WP).clone();
  const rBowHand = raiderBow.handL.getWorldPosition(WQ).clone();
  if (raiderBow.visible && raiderRig.bowG.visible && hs >= 12.25 && hs < RAIDER_REL + 0.7) {
    aimBowRig(raiderRig, RAIDER_SOLVE.d, hs >= 12.75 && hs < RAIDER_REL ? rStrHand : null);
  } else {
    aimBowRig(raiderRig, null, null);
  }
  raiderBow.face?.set(EXPRESSIONS[hs >= 13.1 && hs <= 13.8 || hs >= 20.2 && hs <= 20.8 ? 'fierce' : 'angry']);

  arrow2.visible = hs >= 12.60 && hs < RAIDER_HIT;
  if (arrow2.visible) {
    if (hs < RAIDER_REL) {
      const d2 = rBowHand.clone().sub(rStrHand);
      const dn = d2.lengthSq() > 0.01 ? d2.normalize() : RAIDER_SOLVE.d;
      arrow2.position.copy(rStrHand).addScaledVector(dn, 0.42);
      arrow2.quaternion.setFromUnitVectors(NEGZ, dn);
      arrow2.scale.set(1, 1, 1);
    } else {
      const st2 = arrow2State(hs);
      arrow2.position.copy(st2.pos);
      arrow2.quaternion.setFromUnitVectors(NEGZ, st2.dir);
      arrow2.scale.set(1.5, 1.5, 1.35);
      const sm2 = streaks.show([st2.pos.x, st2.pos.y, st2.pos.z], [st2.vel.x, st2.vel.y, st2.vel.z], { length: 3.4, alpha: 0.92 });
      if (sm2) sm2.scale.set(2.2, 2.2, 3.4);
    }
  }

  // 4. Chestnut Horse + Raider Spear (Act III Opposing Cross-Pass Knock-Off!)
  if (hs >= 16.20 && hs <= 23.00) {
    const cw = chestnutEast(hs);
    if (hs < 18.75) {
      rideOnHorse(chestnutHorse, raiderSpear, cw, hs, {
        armR: [1.52, 0.08, 0], elbowR: 0.15, wristR: [-1.57, 0, 0],
        wristL: [-0.72, 0.22, -0.18],
      }, { breathe: hs });
    } else {
      rideOnHorse(chestnutHorse, null, cw, hs, {}, { breathe: hs });
      raiderSpear.visible = true;
      const u = hs - 18.75, Tfly = 0.90;
      const k = clamp(u / Tfly);
      const arcY = 4 * 1.45 * k * (1 - k);
      const rx0 = cw.x - u * 4.5;
      if (k < 1) {
        poseFigure(raiderSpear, {
          x: rx0, y: GY + 0.5 + arcY + lerp(1.0, 0.1, k), z: -1.3 - 0.3 * k,
          yaw: EAST, fly: -lerp(0.25, 1.45, k), lean: -0.5,
          armL: [2.2, -0.8, 0], armR: [2.2, 0.8, 0], legL: 0.6, kneeL: 0.4,
          wristL: [-0.3, 0.2, -0.4], wristR: [-1.2, 0, 0],
        });
        raiderSpear.face?.set(EXPRESSIONS.shock);
      } else {
        const landX = chestnutEast(18.75 + Tfly).x - Tfly * 4.5;
        poseFigure(raiderSpear, {
          x: landX, y: GY + 0.24, z: -1.6, yaw: EAST,
          lie: 'back', armL: [0.3, -0.8, 0], armR: [0.4, 0.8, 0], legL: 0.25, kneeL: 0.2,
          wristL: [-0.3, 0.2, -0.4],
        });
        raiderSpear.face?.set(EXPRESSIONS.pained);
      }
    }
  }
}

// ------------------------------------------------------------------ Cameras (shifted cleanly with canyon coordinates)
const whipFromBow = () => {
  const st = arrow1State(4.68);
  return { pos: st.pos.clone().add(v(-1.4, 0.35, 1.5)), look: st.pos.clone().addScaledVector(HUSK_SOLVE.d, 3), fov: 38 };
};
const sideArrowCam = arrowCam(arrow1Pos, arrow1Vel, { mode: 'side', dist: 1.55, side: 0.7, up: 0.18, fov: 44 });
const povArrowCam = arrowCam(arrow1Pos, arrow1Vel, { mode: 'pov', back: 1.05, side: 0.24, up: 0.16, fov: 50 });

const heroAt = (t, dy = 1.4) => {
  const isW = bodyTime(t) >= 16.20;
  const w = isW ? heroRouteWest(Math.min(bodyTime(t), 22.60)) : heroRouteEast(bodyTime(t));
  return v(w.x, GY + dy, w.z);
};

const rawShots = [
  { at: 0.00, scene: 'canyon', name: 'ground-level hooves walk',
    // Locked-off low-angle steady shot (>= 0.48 m off ground, zero ease-vs-accel shudder!) as hooves walk smoothly past
    cam: (t, k) => ({ pos: v(-68.3, GY + 0.50, 0.35), look: v(-68.7, GY + 0.48, -1.6), fov: 36 }) },
  { at: 1.45, scene: 'canyon', name: 'ambush archer nock',
    cam: (t, k) => ({ pos: v(HUSK_POS[0] + 2.15, GY + 2.35, HUSK_POS[1] - 1.65 - 0.15 * k), look: v(HUSK_POS[0], GY + 2.35, HUSK_POS[1]), fov: 34, lens: { fstop: 2.6 } }) },
  { at: 2.95, scene: 'canyon', name: 'canyon two-shot bow draw',
    cam: (t, k) => {
      const a = heroAt(t, 1.4);
      return { pos: v(HUSK_POS[0] - 2.3, GY + 2.75, HUSK_POS[1] + 1.55), look: v(a.x * 0.35 + HUSK_POS[0] * 0.65 + 4, GY + 1.9, a.z * 0.6 + HUSK_POS[1] * 0.4), fov: 42 };
    } },
  { at: 4.05, scene: 'canyon', name: 'anchor hold & release',
    cam: (t, k) => (t < 4.66
      ? { pos: v(HUSK_POS[0] + 2.35 - 0.12 * k, GY + 2.55, HUSK_POS[1] + 1.45), look: v(HUSK_POS[0] + 0.35, GY + 2.35, HUSK_POS[1] - 0.15), fov: 32, lens: { fstop: 2.4 } }
      : whipCam(whipFromBow, sideArrowCam, 4.70, 0.16)(t, k)) },
  { at: 4.85, scene: 'canyon', name: 'arrow side follow-cam',
    cam: (t, k) => sideArrowCam(bodyTime(t)) },
  { at: 5.55, scene: 'canyon', name: 'arrow tail POV',
    cam: (t, k) => povArrowCam(bodyTime(t)) },

  { at: 6.35, scene: 'canyon', name: 'hero gallop & sand thuds',
    // Velocity-matched follow camera ahead of heroHorse (no ease-vs-route shudder!)
    cam: (t, k) => { const h = heroAt(t, 1.25); return { pos: v(h.x + 5.3, GY + 0.90, h.z + 2.75), look: v(h.x - 0.6, h.y + 0.1, h.z), fov: 42 }; } },
  { at: 8.05, scene: 'canyon', name: 'side-on gallop study',
    cam: (t, k) => { const h = heroAt(t, 1.28); return { pos: v(h.x + 0.6, GY + 1.15, h.z + 7.2), look: v(h.x, h.y, h.z), fov: 38 }; } },
  { at: 9.85, scene: 'canyon', name: 'rider shoulder close-up',
    // Steady head/shoulder height camera (zero 3 Hz vertical gait bounce!) as mesas whip past behind Alex
    cam: (t, k) => { const h = heroAt(t, 0); return { pos: v(h.x + 2.0, GY + 2.15, h.z + 1.45), look: v(h.x - 0.1, GY + 1.98, h.z), fov: 30, lens: { fstop: 2.4 } }; } },
  { at: 11.40, scene: 'canyon', name: 'mounted raider pursuit draw',
    cam: (t, k) => {
      const d = darkChaseEast(bodyTime(t));
      const h = heroAt(t, 1.45);
      return { pos: v(d.x - 3.6, GY + 2.4, d.z - 2.3), look: v(lerp(d.x, h.x, 0.62), GY + 1.65, lerp(d.z, h.z, 0.65)), fov: 40 };
    } },
  { at: 13.05, scene: 'canyon', name: 'turn, arrow flight & shield block',
    // Wide flank tracking two-shot strictly inside clear corridor (z <= 10.6): frames Raider releasing on left, Alex turning torso/shield on right, and arrow flying the full gap!
    cam: (t, k) => {
      const h = heroAt(t, 1.80);
      const d = darkChaseEast(bodyTime(t));
      const u = smooth(13.05, 14.40, t);
      const midX = (d.x + h.x) * 0.5;
      return {
        pos: v(midX + 0.8, GY + 2.30, lerp(10.6, 9.2, u)),
        look: v(midX + 0.4, GY + 1.85, -0.35),
        fov: lerp(58, 50, u),
      };
    } },

  { at: 14.65, scene: 'canyon', name: 'ground-level gallop hooves',
    cam: (t, k) => { const h = heroAt(t, 0.45); return { pos: v(h.x + 1.4, GY + 0.50, h.z + 3.2), look: v(h.x - 0.2, GY + 0.48, h.z), fov: 36 }; } },
  { at: 16.20, scene: 'canyon', name: 'opposing cavalry approach',
    cam: (t, k) => ({ pos: v(36.0, GY + 1.25, 9.2 - 1.5 * k), look: v(36.0, GY + 1.25, 0.0), fov: 46 }) },
  { at: 18.00, scene: 'canyon', name: 'cavalry cross-pass knock-off',
    cam: (t, k) => ({ pos: v(37.5 + 1.4 * k, GY + 0.92, 5.45), look: v(36.5 + 1.8 * k, GY + 1.48 + 0.3 * Math.sin(k * Math.PI), -0.4), fov: 44 }) },
  { at: 19.85, scene: 'canyon', name: 'side-by-side gallop clash',
    cam: (t, k) => { const h = heroAt(t, 1.65); return { pos: v(h.x - 4.4, GY + 1.75, 0.1), look: v(h.x + 0.4, h.y + 0.1, 0.1), fov: 38 }; } },
  { at: 21.65, scene: 'canyon', name: 'braking stop & heroic rear',
    cam: (t, k) => { const h = heroAt(t, 1.55); return { pos: v(h.x - 4.2 + 0.6 * k, GY + 0.85, h.z + 4.4 - 0.3 * k), look: v(h.x, h.y + 0.35 * smooth(22.6, 23.4, t), h.z), fov: 38 }; } },
  { at: 23.55, scene: 'canyon', name: 'mesa sunset crane silhouette',
    cam: (t, k) => { const h = heroAt(t, 1.75); return { pos: v(h.x - 5.2, GY + 2.0 + 1.4 * k, h.z + 5.6 + 1.2 * k), look: v(h.x, h.y, h.z), fov: lerp(42, 50, k) }; } },
];
const shots = rawShots.map(sh => ({ ...sh, cam: impactCam(sh.cam, IMPACTS) }));

// ------------------------------------------------------------------ Lighting & Sand Hoof Dust Physics
const BADLANDS_SUNSET = {
  sun: [-0.82, 0.28, 0.38],
  sunColor: 0xffc684,
  sunI: 3.4,
  hemiSky: 0x89a8d8,
  hemiGround: 0x9b5a34,
  hemiI: 1.5,
  top: 0x3b6ca8,
  horizon: 0xe69f64,
  glow: 0xffb35a,
  fog: 0xd99c6e,
  exposure: 1.06,
  hills: 0x9a5838,
  focus: [15, 3, 0],
};
const light = () => applyLook(stage, BADLANDS_SUNSET);

const physics = createBake({ duration: story.duration });
const dustEvents = [];
for (let dt = 0.22; dt < 1.55; dt += 0.38) {
  const dw = darkWalk(dt);
  dustEvents.push({ t: dt, at: () => v(dw.x, GY + 0.08, dw.z), count: 8, speed: [0.5, 1.6], spread: 0.7, up: 0.35, size: [0.03, 0.06], colors: [0xc46b3b, 0xd8824e], life: 0.75, seed: 2 + Math.round(dt * 10) });
}
for (let ht = 6.35; ht <= 16.05; ht += 0.22) {
  const w = heroRouteEast(ht);
  dustEvents.push({ t: ht, at: () => v(w.x - 0.5, GY + 0.1, w.z), count: 10, speed: [1.0, 2.8], spread: 0.85, up: 0.45, size: [0.04, 0.085], colors: [0xb95c32, 0xd47944, 0xa24d28], life: 0.9, seed: 30 + Math.round(ht * 10) });
}
for (let ht = 16.30; ht <= 22.55; ht += 0.22) {
  const w = heroRouteWest(ht);
  dustEvents.push({ t: ht, at: () => v(w.x + 0.5, GY + 0.1, w.z), count: 12, speed: [1.2, 3.2], spread: 0.9, up: 0.45, size: [0.04, 0.09], colors: [0xb95c32, 0xd47944, 0xa24d28], life: 0.95, seed: 190 + Math.round(ht * 10) });
}
dustEvents.push(
  { t: HUSK_HIT,   at: () => v(21.0, GY + 0.1, 0.9), count: 22, speed: [1.5, 3.8], spread: 0.9, up: 0.8, size: [0.04, 0.08], colors: [0xc66d3e, 0xe08d58], life: 1.0, seed: 301 },
  { t: 6.75,       at: () => v(26.8, GY + 0.1, 1.3), count: 20, speed: [1.5, 3.5], spread: 0.9, up: 0.8, size: [0.04, 0.08], colors: [0xc66d3e, 0xe08d58], life: 1.0, seed: 302 },
  { t: RAIDER_HIT, at: () => v(heroAtRel.x, GY + 1.9, heroAtRel.z), count: 14, speed: [2.0, 4.5], spread: 0.8, up: 0.4, size: [0.02, 0.045], colors: [0xfff2b0, 0xffffff], life: 0.45, seed: 303 },
  { t: 18.75,      at: () => v(35.8, GY + 1.9, 0.1), count: 22, speed: [2.5, 5.2], spread: 0.9, up: 0.5, size: [0.03, 0.06], colors: [0xfff4be, 0x7ef2ff], life: 0.55, seed: 304 },
  { t: 19.65,      at: () => v(38.7, GY + 0.1, -1.6), count: 28, speed: [1.4, 3.8], spread: 1.1, up: 0.65, size: [0.04, 0.09], colors: [0xb95c32, 0xd47944, 0x5c3622], life: 1.6, seed: 305 },
  { t: 20.55,      at: () => v(16.8, GY + 2.0, 0.1), count: 16, speed: [2.4, 5.0], spread: 0.8, up: 0.45, size: [0.025, 0.045], colors: [0xfff2aa, 0xffffff], life: 0.48, seed: 306 },
);
physics.debris({ ground: groundAt, events: dustEvents });

// ------------------------------------------------------------------ Soundtrack (no pitched synth sweeps!)
async function soundtrack() {
  const sr = 48000, len = Math.ceil(story.duration * sr);
  const ctx = new OfflineAudioContext(2, len, sr);
  const E = createEpicSound(ctx, { reverbSec: 1.8 });

  // Rhythmic hooves galloping across canyon (real epicSound gallop/march, 0 synth steps!)
  E.march(0.15, 1.50, { rate: 1.9, gain: 0.14, p: -0.2 });
  E.gallop(6.35, 22.55, { rate: 2.55, gain: 0.24, p: 0.0, riders: 2 });

  E.bowCreak(2.95, { len: 0.70, gain: 0.16, p: -0.3 });
  E.bowRelease(HUSK_REL, { gain: 0.34, p: -0.4 });
  E.arrowBy(5.15, { len: 0.22, gain: 0.28, p0: -0.45, p1: 0.45 });
  E.arrowHit(HUSK_HIT, 'earth', { gain: 0.36, p: 0.3 });
  E.arrowHit(6.75, 'earth', { gain: 0.28, p: 0.2 });
  E.bowCreak(12.75, { len: 0.45, gain: 0.16, p: -0.3 });
  E.bowRelease(RAIDER_REL, { gain: 0.34, p: -0.3 });
  E.arrowBy(13.68, { len: 0.22, gain: 0.26, p0: -0.5, p1: 0.45 });
  E.shieldHit(RAIDER_HIT, { gain: 0.38, p: 0.1 });
  E.arrowHit(RAIDER_HIT, 'wood', { gain: 0.28, p: 0.1 });

  E.swordClash(18.75, { gain: 0.48, heavy: 1.5, p: 0.0 });
  E.bodyHit(18.75, { gain: 0.46, p: 0.0 });
  E.bodyFall(19.65, { gain: 0.56, p: -0.2 });
  E.swordClash(20.55, { gain: 0.38, heavy: 1.1, p: 0.0 });

  E.strings(0, 6.4, ['D3', 'A3', 'F4'], { gain: 0.032 });
  E.strings(6.4, 16.2, ['G3', 'D4', 'Bb4'], { gain: 0.038 });
  E.strings(16.2, 24.8, ['D3', 'A3', 'D4'], { gain: 0.042 });
  for (let t = 6.4; t < 22.5; t += 0.48) E.warDrum(t, { gain: t > 16.2 ? 0.22 : 0.14, pitch: 0.95 });
  E.timpani(18.75, 'D2', { gain: 0.34 });
  E.timpani(22.65, 'A1', { gain: 0.38 });

  const buffer = await ctx.startRendering();
  return { buffer, report: { silent: false, sweeps: E.sweeps } };
}

// ------------------------------------------------------------------ Director Boot & Checks (HORSE_RIDING + ARCHERY)
const ARROW_SHOTS = [
  { label: 'husk-canyon',   arrow: arrow1, stringHand: husk.handR,      bowHand: husk.handL,      head: husk.head,      target: alex.chest,        release: HUSK_REL,   impact: HUSK_HIT,   speed: [45, 95] },
  { label: 'raider-gallop', arrow: arrow2, stringHand: raiderBow.handR, bowHand: raiderBow.handL, head: raiderBow.head, target: alex.props.shield, release: RAIDER_REL, impact: RAIDER_HIT, speed: [45, 95] },
];

const SOLID_PASS = new Set([0, B.CACTUS, B.DEAD_BUSH].filter(x => x !== undefined));
const solidAt = (x, y, z) => {
  const id = stage.world.getVoxel(Math.floor(x), Math.floor(y), Math.floor(z));
  return id && !SOLID_PASS.has(id);
};
const shown = o => { for (; o; o = o.parent) if (o.visible === false) return false; return true; };

const D = await createDirector({ story, stage, cast, audioDir: null });
await D.mount({
  shots,
  directors: { canyon: directAll },
  reset: () => {},
  light,
  grade: () => 'none',
  physics,
  soundtrack,
  wavBase64,
});

window.pilot.claims = () => ({});
window.pilot.unstaged = () => ({});
window.pilot.checkStory = o => claimChecker({ claims: {}, lines: story.lines, render: window.pilot.renderFrame, ...o });
window.pilot.storySheets = () => storySheets(story, window.pilot.renderFrame);
window.pilot.stillness = (o = {}) => stillness({ lines: story.lines, render: t => window.pilot.renderFrame(t), cast, camera: stage.camera, ...o });
window.pilot.combat = () => ([
  { name: 'mounted block', from: 13.0, to: 14.65 },
  { name: 'cavalry clash', from: 17.9, to: 21.65 },
]);
window.pilot.impacts = () => IMPACTS;
window.pilot.checkArchery = () => archeryChecker({ shots: ARROW_SHOTS, render: window.pilot.renderFrame, camera: stage.camera });
window.pilot.checkHorses = () => {
  const bad = cast.filter(a => /horse/i.test(a.name) && !a.isHorse).map(a => ({ name: a.name, why: 'must use gameHorse() from cineHorse.js' }));
  for (const t of [0.6, 8.9, 13.55, 18.0, 20.55, 22.9, 24.4]) {
    window.pilot.renderFrame(t);
    for (const [rider, horse] of [[alex, heroHorse], [raiderBow, darkHorse], [raiderSpear, chestnutHorse]]) {
      if (!rider.visible || !horse.visible || !rider.userData?.gait?.ride) continue;
      const dist = Math.hypot(rider.position.x - (horse.userData.seatX ?? horse.position.x), rider.position.z - (horse.userData.seatZ ?? horse.position.z));
      if (dist > 0.35) bad.push({ name: rider.name, why: `at ${t} s sits ${dist.toFixed(2)} m off ${horse.name} saddle-seat` });
    }
  }
  return bad;
};
window.pilot.checkSolids = async ({ from = 0, to = story.duration, step = 1 / 12, times } = {}) => {
  const found = [], A = new T.Box3(), M = new T.Box3(), P = new T.Vector3();
  const ts = Array.isArray(times) && times.length ? times : Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => +(from + i * step).toFixed(4));
  for (const t of ts) {
    window.pilot.renderFrame(t);
    scene.updateMatrixWorld(true);
    for (const a of cast) {
      if (!a.visible) continue;
      A.makeEmpty();
      a.traverse(o => {
        if (o.isMesh && shown(o) && !o.material?.transparent) {
          if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
          A.union(M.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld));
        }
      });
      if (A.isEmpty()) continue;
      const s = A.getSize(P).multiplyScalar(0.14), b = A.clone().expandByVector(s.negate()), lo = b.min, hi = b.max;
      let inBlock = null;
      for (const fx of [0.3, 0.5, 0.7]) for (const fy of [0.3, 0.55, 0.8]) for (const fz of [0.3, 0.5, 0.7]) {
        const x = lo.x + (hi.x - lo.x) * fx, y = lo.y + (hi.y - lo.y) * fy, z = lo.z + (hi.z - lo.z) * fz;
        if (!inBlock && solidAt(x, y, z)) inBlock = [x, y, z].map(Math.floor);
      }
      if (inBlock) found.push({ what: a.name, through: `a block at ${inBlock}`, from: t, to: t });
    }
    await new Promise(r => setTimeout(r, 0));
  }
  return found;
};

window.pilot.checkShots = async ({ times } = {}) => {
  const out = [], cam = stage.camera, laid = shots.map((s, i) => ({ ...s, end: shots[i + 1]?.at ?? story.duration }));
  const pairs = Array.isArray(times) && times.length
    ? times.map(t => ({ sh: laid.findLast(s => s.at <= t) ?? laid[0], t }))
    : laid.flatMap(sh => [0.15, 0.5, 0.85].map(k => ({ sh, t: +(sh.at + (sh.end - sh.at) * k).toFixed(2) })));
  for (const { sh, t } of pairs) {
    window.pilot.renderFrame(t);
    scene.updateMatrixWorld(true);
    const o = cam.position;
    if (solidAt(o.x, o.y, o.z)) out.push({ shot: sh.name, t, problem: 'the lens is inside a block' });
    for (const a of cast) {
      if (!a.visible) continue;
      const g = a.userData.gait ?? {};
      const floorY = groundAt(a.position.x, a.position.z);
      if (!g.lie && !g.airborne && !g.fly && !g.ride && a.position.y - floorY > 0.35) {
        out.push({ shot: sh.name, t, problem: `${a.name} floats ${(a.position.y - floorY).toFixed(1)} m above ground` });
      }
      if (solidAt(a.position.x, a.position.y + 0.9, a.position.z)) {
        out.push({ shot: sh.name, t, problem: `${a.name} stands inside a block` });
      }
    }
    await new Promise(r => setTimeout(r, 0));
  }
  return out;
};

window.pilot.render = window.pilot.renderFrame;
