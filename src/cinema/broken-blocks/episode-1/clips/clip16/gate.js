import * as T from 'three';
import { blockMaterial, blockTex, texBox } from '../../../../claudeStage.js';
import { gateLeaves } from '../../../../brokenSetsGemini4.js';

// The great gate falling (VII.14-VII.15), made once for clip 16 and again for clip 0's cold open (P.1): the place
// 'citadel''s own coordinates. Clip 15's shut gate (its leaves at (29.5, 4, 78.7), hinges x 26 and 33; the oak bar at
// (29.5, 7.6, 78.35) on the city side) under four blows of the ram; the fourth bursts it inward.
export const GATE_AT = [29.5, 4, 78.7], BAR_AT = [29.5, 7.6, 78.35];
export const HIT = 82.25, BACK = 84.45;         // the ram's middle (z) when its head meets the oak, and pulled back
export const OPEN = 84 * Math.PI / 180;         // the leaves stop against the jambs (x 26 and 33: past 86 degrees they are in the stone)
export const SWING = .5;                        // seconds from the fourth blow to the jambs
// clip 15's pushers on the ram: [x of the body, z behind the middle, x of the hands, z of the hands] (the ram's frame)
export const PUSH = [[-.5, 3.45, -.3, 2.72], [.5, 3.45, .3, 2.72], [-1.25, 2.92, -1.25, 2.16], [1.25, 2.92, 1.25, 2.16]];
// the five men on their boards against the leaves (the sergeant the east one), and the way each is thrown
export const MEN = [
  { x: 27.2, dir: [-.06, -1] }, { x: 28.4, dir: [-.12, -1] }, { x: 29.6, dir: [.1, -1] }, { x: 30.8, dir: [.12, -1] }, { x: 31.9, dir: [.04, -1], sergeant: true },
].map(m => ({ ...m, z: 77.95 }));

const ease = (a, b, t) => T.MathUtils.smoothstep(t, a, b);
const hash = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

/** The ram's middle (z) as keys for cineGait.route (its pushers walk them, the ram rides with the first): rolled in, the
 *  head on the oak at `touch`; then for each blow pulled back on its wheels (walking backwards), a pause, run at the gate;
 *  after the last it rolls on through the gap. */
export function ramKeys(touch, blows, { from = 88.7, roll = .8 } = {}) {
  const k = [[touch - (from - HIT) / roll, from], [touch, HIT]];
  let prev = touch;
  blows.forEach((b, i) => {
    const bounce = 0; // (round 02: no bounce: its 0.25 m in 0.3 s was too short a leg to walk (motion: the feet at 120 m/s); the ram rests on the oak, then is hauled back. The leg from a key is walked backwards when that key says back)
    if (bounce) k.push([prev + .3, HIT + bounce]);
    k.push([prev + .45, HIT + bounce, { back: true }], [prev + 1.5, BACK], [b - 1.0, BACK], [b, HIT, i < blows.length - 1 ? { back: true } : {}]);
    prev = b;
  });
  k.push([prev + .7, HIT - 2.2]);
  return k;
}

/** The leaves' angle (rad, inward) at t: a shudder on each blow; after the last, flung to the jambs with a rebound. */
export function leafAngle(t, blows, side = 1) {
  const last = blows[blows.length - 1];
  if (t >= last) {
    const u = t - last;
    if (u < SWING) { const k = u / SWING; return OPEN * (1 - (1 - k) * (1 - k)); }
    const v = u - SWING; return OPEN - (.12 + .02 * side) * Math.exp(-v / .14) * Math.abs(Math.sin(v * 14));
  }
  let a = 0; for (const b of blows.slice(0, -1)) { const u = t - b; if (u >= 0) a += .035 * Math.exp(-u / .09) * Math.abs(Math.sin(u * 40)); }
  return a;
}

/** The gate: clip 15's leaves, the bar in two halves, the game's block-breaking cracks (destroy_stage_0-9) over the
 *  oak, and the splinters and stone chips of the blows. update(t, blows) poses it all for the film's time. */
export async function buildGate(scene, at) {
  const g = gateLeaves(scene, at(...GATE_AT)), [west, east] = g.userData.leaves;
  // (B-55, G16-05: the cracks tile once a metre over 7 m of oak; with no mipmaps the far texels shimmered, split 5.07, burst 5.06, duel 2.86.
  // Their own copies are mipmapped, minified linearly between levels, with anisotropy; magnified still nearest, so close up the pixels are the game's)
  const stages = (await Promise.all(Array.from({ length: 10 }, (_, i) => blockTex(`destroy_stage_${i}.png`)))).map(tex => {
    const c = tex.clone(); c.generateMipmaps = true; c.minFilter = T.LinearMipmapLinearFilter; c.magFilter = T.NearestFilter; c.anisotropy = 8; c.needsUpdate = true; return c; });
  const crackMat = () => { const m = blockMaterial(stages[0]); m.transparent = true; m.alphaTest = .08; m.depthWrite = false; m.polygonOffset = true; m.polygonOffsetFactor = -2; m.color.setRGB(.55, .5, .46); return m; };
  const cracks = [west, east].map((h, i) => { const s = i ? 1 : -1, m = crackMat(); texBox(h, [3.52, 7.02, .34], [-s * 1.75, 3.5, 0], m); return m; });
  // the bar: two halves, each hung from its outer end (so a split bows its middle toward the city)
  const oak = new T.MeshStandardMaterial({ color: 0x3a2414, roughness: .9 }), barCrack = crackMat();
  const halves = [-1, 1].map(s => {
    const pivot = new T.Group(); pivot.position.set(...at(BAR_AT[0] + s * 3.6, BAR_AT[1], BAR_AT[2])); scene.add(pivot);
    const half = new T.Group(); half.position.set(-s * 1.8, 0, 0); pivot.add(half);
    const box = new T.Mesh(new T.BoxGeometry(3.6, .34, .3), oak); box.castShadow = box.receiveShadow = true; half.add(box);
    texBox(half, [3.62, .36, .32], [0, 0, 0], barCrack);
    return { s, pivot, half };
  });
  // splinters of oak and chips of stone: boxes thrown by the blows, a function of the film's time
  const wood = new T.MeshStandardMaterial({ color: 0x5a3a1e, roughness: .9 }), stone = new T.MeshStandardMaterial({ color: 0x9a9490, roughness: .95 });
  const bits = Array.from({ length: 64 }, (_, i) => {
    const chip = i >= 46, m = new T.Mesh(new T.BoxGeometry(chip ? .09 : .05 + .05 * hash(i, 1), chip ? .07 : .04, chip ? .08 : .18 + .22 * hash(i, 2)), chip ? stone : wood);
    m.castShadow = true; m.visible = false; scene.add(m); return { m, i, chip };
  });
  const [ox, oy, oz] = at(0, 0, 0), FLOOR = 4;
  function flyBit(b, t0, t) {
    const { m, i, chip } = b, u = t - t0; if (u < 0) { m.visible = false; return; }
    const x0 = chip ? 26.5 + 6 * hash(i, 3) : 29.5 + (hash(i, 3) - .5) * 3.2, y0 = chip ? 10.6 + .3 * hash(i, 4) : 5 + 4 * hash(i, 4), z0 = chip ? 78.6 : 78.3;
    const vx = (hash(i, 5) - .5) * 2.4, vy = chip ? 0 : .5 + 2.5 * hash(i, 6), vz = chip ? -.4 * hash(i, 7) : -(2 + 4.5 * hash(i, 7));
    const land = (vy + Math.sqrt(vy * vy + 19.6 * (y0 - FLOOR - .03))) / 9.8, s = Math.min(u, land), slide = Math.max(0, u - land), skid = .35 * (1 - Math.exp(-slide / .12));
    const y = Math.max(FLOOR + .03, y0 + vy * s - 4.9 * s * s), k = Math.hypot(vx, vz) || 1;
    m.visible = true; m.position.set(ox + x0 + vx * s + vx / k * skid, oy + y, oz + z0 + vz * s + vz / k * skid);
    m.rotation.set(s * (6 + 6 * hash(i, 8)), s * 3 * hash(i, 9), s * 4 * hash(i, 10));
  }
  function update(t, blows) {
    const [b1, b2, b3, b4] = blows, after = b => t >= b;
    const aW = leafAngle(t, blows, -1), aE = leafAngle(t, blows, 1);
    west.rotation.y = aW; east.rotation.y = -aE;
    // the cracks: the game's ten stages, deeper with each blow (the west leaf splits on the last)
    const stW = after(b4) ? 9 : after(b3) ? 6 : after(b2) ? 4 : after(b1) ? 1 : -1, stE = after(b4) ? 7 : after(b3) ? 5 : after(b2) ? 3 : after(b1) ? 1 : -1;
    [[cracks[0], stW], [cracks[1], stE]].forEach(([m, st]) => { m.visible = st >= 0; if (st >= 0) m.map = stages[st]; });
    const stB = after(b3) ? 8 : after(b2) ? 3 : -1; barCrack.visible = stB >= 0; if (stB >= 0) barCrack.map = stages[stB];
    // the bar: it jumps in its brackets on each blow; on the third it splits and bows; on the fourth its halves fly
    let jump = 0; for (const b of [b1, b2, b3]) { const u = t - b; if (u >= 0) jump += .07 * Math.exp(-u / .12) * Math.abs(Math.sin(u * 26)); }
    const bow = after(b3) ? .055 * (1 - Math.exp(-(t - b3) / .06)) : 0;
    for (const h of halves) {
      const { s, pivot, half } = h;
      if (!after(b4)) { pivot.position.set(...at(BAR_AT[0] + s * 3.6, BAR_AT[1] + jump, BAR_AT[2])); pivot.rotation.set(0, s * bow, s * .02 * jump); half.position.set(-s * 1.8, 0, 0); half.rotation.set(0, 0, 0); continue; }
      const u = t - b4, land = 1.02, w = Math.min(u, land), slide = Math.max(0, u - land), sk = .4 * (1 - Math.exp(-slide / .15));
      const vx = s * 1.5, vy = 1.6, vz = -6.0, x0 = BAR_AT[0] + s * 1.8, y = Math.max(FLOOR + .17, BAR_AT[1] + vy * w - 4.9 * w * w);
      pivot.position.set(...at(x0 + vx * w + s * .3 * sk, y, BAR_AT[2] + vz * w - sk)); pivot.rotation.set(-2 * Math.PI * w / land, s * .5 * w / land, 0);
      half.position.set(0, 0, 0);
    }
    // splinters: a few from the outer face at the second and third blows, the most at the fourth; stone chips with it
    bits.forEach(b => { const t0 = b.chip ? b4 + .05 + .25 * hash(b.i, 11) : b.i < 6 ? b2 : b.i < 12 ? b3 : b4 + .01 * (b.i % 5); flyBit(b, t0, t); });
  }
  return { group: g, leaves: [west, east], halves, update };
}

/** Where the leaves are at t, for a body that must stay clear of them: [hinge x, z, angle] (place coordinates). */
export const leafLines = (t, blows) => [[26, GATE_AT[2], leafAngle(t, blows, -1), 1], [33, GATE_AT[2], leafAngle(t, blows, 1), -1]];
