// Chu's long boats on the Heron at Reedford, for the flashes that recall them (clip 22's `flashC`, clip 24's `flashH`): the boats of the new clip 13 (the game's mangrove boat 1.5 x 1 x 2.5, a soul lantern on a pole at each end,
// eight more out in the mist) closing in on clip 13's clock (`closing`), and pushing off and rowing away as the new clip 20's `row` has them (`rowing`: they turn about and go east on a long stroke). Clip 0's `boats` hook
// builds the same boats by its own copy of these calls. Marks are clip 13's, in its group's frame (the world adds the place's origin and the block the group is lifted).
import * as T from 'three';
import { createBoatModel } from '../../../../boatModel.js';

const { PI, sin, cos, max, hypot } = Math;
export const LIFT = 1, WATER = 3.0, TOP = 5, XE = 84, SPEED = 1.7, S_LAND = -13, ROWV = 2.8, ROWS = .9;
const sm = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };

export function createHeronBoats(scene, [ROX, ROZ]) {
  const RG = (x, y, z) => new T.Vector3(ROX + x, y + LIFT, ROZ + z);
  const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(140,255,225,.95)'); gr.addColorStop(.25, 'rgba(70,220,190,.45)'); gr.addColorStop(1, 'rgba(40,180,160,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })();
  const lantern = () => { const g = new T.Group(), cage = new T.Group(), plate = new T.MeshLambertMaterial({ color: 0x2a2a30 }); for (const y of [-.14, .14]) { const p = new T.Mesh(new T.BoxGeometry(.26, .04, .26), plate); p.position.y = y; cage.add(p); }
    const core = new T.Mesh(new T.BoxGeometry(.2, .2, .2), new T.MeshBasicMaterial({ color: 0x8cf5e0 }));
    const spr = new T.Sprite(new T.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); spr.scale.setScalar(.9); g.add(cage, core, spr); return g; };
  const POLE = new T.MeshLambertMaterial({ color: 0x4a3622 });
  const lampsOn = g => { for (const [x, z] of [[-2.3, -.3], [2.3, .3]]) { const l = lantern(); l.position.set(x, 1.2, z); g.add(l); const pole = new T.Mesh(new T.BoxGeometry(.06, 1.2, .06), POLE); pole.position.set(x, .6, z); g.add(pole); } };
  const makeBoat = () => { const g = new T.Group(), bm = createBoatModel('mangrove_boat'); bm.group.scale.set(1.5, 1, 2.5); for (const o of [bm.leftOar, bm.rightOar]) o.position.z = .15; bm.group.rotation.y = PI / 2; g.add(bm.group);
    bm.group.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); lampsOn(g); g.visible = false; scene.add(g); return { g, bm }; };
  const boats = [[-9, 0], [9, 3], [-21, 6], [21, 8]].map(([z, lag], i) => ({ ...makeBoat(), z, lag, i }));
  const far = [[104, -33], [110, -15], [106, 3], [113, 17], [119, -5], [116, 31], [124, -24], [127, 11]].map(([x0, z], i) => ({ ...makeBoat(), x0, z, ph: i * 1.7 }));
  const mark = b => ({ x: XE + 2 * (b.z === -9 ? 0 : b.z === 9 ? 1.5 : 3) + b.lag, z: b.z });
  const put = (b, x, y, z, yaw, rx, rz, stroke) => { b.g.position.copy(RG(x, y, z)); b.g.rotation.set(rx, yaw, rz); const m = stroke === null ? .1 : .5 * sin(stroke); for (const o of [b.bm.leftOar, b.bm.rightOar]) o.rotation.x = m; b.g.visible = true; };
  const api = {
    RG, boats, far, mark,
    hide() { for (const b of [...boats, ...far]) b.g.visible = false; },
    /** clip 13's boats at the battle second s (-23 to -13): closing in to their marks. */
    closing(s) { const k = max(0, S_LAND - s);
      far.forEach(b => put(b, b.x0 + .8 * SPEED * k, WATER + .05 * sin(s * .8 + b.ph), b.z, 0, .01 * sin(s * 1.1 + b.ph), .012 * sin(s * .9 + b.ph), k > 0 ? s * 2.2 + b.ph : null));
      boats.forEach((b, i) => { const m = mark(b); put(b, m.x + SPEED * k, WATER + .06 * sin(s * .8 + b.z), m.z, 0, .02 * sin(s * 1.1 + i), .015 * sin(s * .9 + i), s < S_LAND ? s * 2.2 + i : null); }); },
    /** clip 20's `row`: u seconds after the push, each boat a quarter second after the last: they turn about and row east. */
    /** where boat i is u0 seconds after the push, in the group's frame (no boat is moved). */
    rowAt(i, u0) { const b = boats[i], m = mark(b), u = u0 - .25 * i; if (u <= 0) return { x: m.x, z: m.z, u: 0, turn: 0 };
      const turn = sm(0, 1.6, u), d = ROWV * (u < 1.6 ? u * u / 3.2 * .5 : .4 + (u - 1.6)), n = hypot(1, -.12 + .05 * i); return { x: m.x + d / n, z: m.z + d * (-.12 + .05 * i) / n, u, turn }; },
    rowing(u0) {
      boats.forEach((b, i) => { const r = api.rowAt(i, u0), y = WATER + .06 * sin(u0 * .8 + b.z);
        put(b, r.x, y, r.z, PI * r.turn, r.u > 0 ? .02 * sin(u0 * 1.1 + i) : 0, r.u > 0 ? .015 * sin(u0 * .9 + i) : 0, r.u > 0 ? 2 * PI * ROWS * r.u : null); });
      far.forEach(b => { const u = max(0, u0), d = ROWV * .9 * max(0, u - 1); put(b, b.x0 + d, WATER + .05 * sin(u0 * .8 + b.ph), b.z, u > .8 ? PI : 0, .01 * sin(u0 * 1.1 + b.ph), .012 * sin(u0 * .9 + b.ph), u > .5 ? 2 * PI * ROWS * u + b.ph : null); }); },
  };
  return api;
}
