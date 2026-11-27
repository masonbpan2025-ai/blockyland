// Reusable battle visual effects for Blockyland films, distilled from the three combat references
// (outputs/references/fight-reference, horse-archery, villager-pillager; guides: FIGHT_SCENES.md, ARCHERY.md):
//   - createBladeSmears: 3D curved arc ribbons (2-4 frames) along fast swings so blades read without blinding bloom
//   - createTerrainScars: persistent ground craters / skid patches (dirt, snow, mud) that appear at impact and stay
//   - createBoltStreaks: thin white air-streak trails behind fast arrows/crossbow bolts
//   - attachStuckArrow: parents a hit arrow onto a target or shield with a short quiver, staying through later shots
import * as T from 'three';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

/** Build a curved tapered ribbon arc (inner radius r0, outer radius r1, sweep angle span) in the XZ plane. */
function makeArcGeometry(r0 = .45, r1 = 1.35, span = Math.PI * .78, segs = 14) {
  const pos = [], uvs = [], idx = [];
  for (let i = 0; i <= segs; i++) {
    const u = i / segs, a = -span / 2 + u * span;
    const ca = Math.cos(a), sa = Math.sin(a);
    // Taper the trailing tail (u -> 0) and leading tip (u -> 1) so the smear forms a sharp crescent
    const taper = Math.sin(u * Math.PI) ** .65;
    const ri = r0 + (r1 - r0) * .55 * (1 - taper);
    pos.push(ca * ri, 0, sa * ri, ca * r1, 0, sa * r1);
    uvs.push(u, 0, u, 1);
    if (i < segs) {
      const k = i * 2;
      idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

// Local orientation [rotX, rotY, rotZ, yOff, scale] for each swing move (actor faces -z)
const MOVE_ARC = {
  slash:    [0, -Math.PI * .5, .18, 1.18, 1.0],
  sweep:    [0, Math.PI * .5, -.15, 1.15, 1.2],
  chop:     [Math.PI * .5, -Math.PI * .5, 0, 1.22, 1.05],
  overhead: [Math.PI * .5, -Math.PI * .5, 0, 1.35, 1.3],
  thrust:   [0, -Math.PI * .5, .05, 1.15, .75],
  bash:     [0, -Math.PI * .5, -.25, 1.1, .7],
};

/**
 * Pool of 3D curved weapon-swing smears. Call begin() once per frame, then show(actor, smear, opts) for every fighter
 * whose BAT.state().smear is non-null. Pure function of t: safe for scrubbing, motion blur samples, and --redo.
 */
export function createBladeSmears(scene, { max = 12, color = 0xf4f8ff, opacity = .62 } = {}) {
  const geo = makeArcGeometry();
  const pool = Array.from({ length: max }, () => {
    const mat = new T.MeshBasicMaterial({ color, transparent: true, opacity, side: T.DoubleSide, depthWrite: false });
    const mesh = new T.Mesh(geo, mat);
    mesh.visible = false;
    mesh.frustumCulled = false;
    scene.add(mesh);
    return mesh;
  });
  let used = 0;
  function begin() {
    used = 0;
    for (const m of pool) m.visible = false;
  }
  function show(actor, smear, { color: c, scale: sc = 1 } = {}) {
    if (!smear || used >= pool.length || !actor?.visible) return null;
    const m = pool[used++];
    const cfg = MOVE_ARC[smear.move] ?? MOVE_ARC.slash;
    const s = (actor.scale?.y ?? 1) * cfg[4] * sc;
    // Actor faces -z; align smear with actor world position and facing yaw
    const yaw = actor.rotation?.y ?? 0;
    m.visible = true;
    m.position.set(actor.position.x, actor.position.y + cfg[3] * (actor.scale?.y ?? 1), actor.position.z);
    m.rotation.set(0, yaw, 0, 'YXZ');
    m.rotateX(cfg[0]); m.rotateY(cfg[1] + (smear.k - .5) * .6); m.rotateZ(cfg[2]);
    m.scale.setScalar(s);
    if (c !== undefined) m.material.color.setHex(c);
    // Sharp peak right at contact (k ~ 0.65), fast fade so it lasts only 2-4 frames
    const env = Math.sin(clamp(smear.k) * Math.PI);
    m.material.opacity = opacity * env * (smear.weight >= 3 ? 1.15 : .95);
    return m;
  }
  return { begin, show, pool };
}

/**
 * Persistent ground scars (craters, disturbed dirt/snow patches, skid marks) that appear at each event's time `t` and
 * stay for the rest of the scene (FIGHT_SCENES.md §6, WAR_ANIMATION.md §5).
 * events: [{ t, at: [x, z], radius?: number, style?: 'dirt'|'snow'|'scorch', seed?: number }]
 */
export function createTerrainScars(scene, { events = [], ground = () => 0 } = {}) {
  const PAL = {
    dirt:   [0x593d28, 0x47301e, 0x6b4b32],
    snow:   [0x9ab0c4, 0x7c93a8, 0xc8d8e6],
    scorch: [0x221d1a, 0x332721, 0x161210],
  };
  const slabGeo = new T.BoxGeometry(1, .08, 1);
  const items = events.map((ev, idx) => {
    const g = new T.Group();
    const [x, z] = ev.at;
    const y = ground(x, z);
    const r = ev.radius ?? 1.3;
    const pal = PAL[ev.style ?? 'dirt'] ?? PAL.dirt;
    const seed = ev.seed ?? (idx * 73 + 17);
    const rng = i => Math.abs(Math.sin((seed + i) * 12.9898) * 43758.5453) % 1;
    // Central sunken patch + ring of tilted voxel clods so it reads as broken Minecraft terrain, not a flat sticker
    const core = new T.Mesh(slabGeo, new T.MeshLambertMaterial({ color: pal[1] }));
    core.scale.set(r * 1.35, .5, r * 1.35);
    core.position.y = .02;
    g.add(core);
    const clods = Math.max(5, Math.round(r * 5));
    for (let i = 0; i < clods; i++) {
      const a = (i / clods) * Math.PI * 2 + rng(i) * .5;
      const dist = r * (.55 + rng(i + 20) * .55);
      const sz = .22 + rng(i + 40) * .28;
      const m = new T.Mesh(slabGeo, new T.MeshLambertMaterial({ color: pal[i % pal.length] }));
      m.scale.set(sz, sz * 1.6, sz);
      m.position.set(Math.cos(a) * dist, sz * .25, Math.sin(a) * dist);
      m.rotation.set((rng(i + 60) - .5) * .6, a, (rng(i + 80) - .5) * .6);
      g.add(m);
    }
    g.position.set(x, y, z);
    g.visible = false;
    scene.add(g);
    return { t: ev.t, until: ev.until ?? Infinity, group: g, scene: ev.scene };
  });
  function update(t, sceneName) {
    for (const it of items) {
      const match = !it.scene || !sceneName || it.scene === sceneName;
      it.group.visible = match && t >= it.t && t < it.until;
    }
  }
  return { update, items };
}

/**
 * Thin white air-streak trails behind fast arrows/bolts (ARCHERY.md 4b: visible for 2-3 frames after release or along
 * active flights so 50-80 m/s projectiles read cleanly at 24-30 fps).
 */
export function createBoltStreaks(scene, { max = 24, color = 0xf4f8ff, opacity = .48 } = {}) {
  const geo = new T.BoxGeometry(.035, .035, 1);
  const pool = Array.from({ length: max }, () => {
    const mat = new T.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false });
    const m = new T.Mesh(geo, mat);
    m.visible = false;
    m.frustumCulled = false;
    scene.add(m);
    return m;
  });
  const _dir = new T.Vector3(), _up = new T.Vector3(0, 1, 0), _q = new T.Quaternion(), _z = new T.Vector3(0, 0, 1);
  let used = 0;
  function begin() {
    used = 0;
    for (const m of pool) m.visible = false;
  }
  function show(pos, vel, { length = 2.4, alpha = 1 } = {}) {
    if (used >= pool.length) return null;
    const speed = Math.hypot(vel[0], vel[1], vel[2]);
    if (speed < 1e-3) return null;
    const m = pool[used++];
    _dir.set(vel[0] / speed, vel[1] / speed, vel[2] / speed);
    m.visible = true;
    m.position.set(pos[0] - _dir.x * length * .5, pos[1] - _dir.y * length * .5, pos[2] - _dir.z * length * .5);
    _q.setFromUnitVectors(_z, _dir);
    m.quaternion.copy(_q);
    m.scale.set(1, 1, length);
    m.material.opacity = opacity * clamp(alpha);
    return m;
  }
  return { begin, show, pool };
}

/**
 * Attach an arrow mesh to a target body part or shield so it appears at tHit, quivers for 0.25 s, and stays bristling
 * through subsequent shots (ARCHERY.md 4b, fight-reference 1:12-1:18).
 */
export function attachStuckArrow(parent, arrowMesh, { at = [0, 0, 0], rot = [0, 0, 0], tHit = 0, until = Infinity } = {}) {
  const holder = new T.Group();
  holder.position.set(...at);
  holder.rotation.set(...rot);
  holder.add(arrowMesh);
  holder.visible = false;
  parent.add(holder);
  return function update(t) {
    const show = t >= tHit && t < until;
    holder.visible = show;
    if (!show) return;
    const u = t - tHit;
    const qv = u < .28 ? Math.sin(u * 58) * .06 * Math.exp(-u * 10) : 0;
    holder.rotation.set(rot[0] + qv, rot[1], rot[2] + qv * .7);
  };
}
