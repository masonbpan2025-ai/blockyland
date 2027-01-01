// Chu's long boats on the Heron at Reedford, for the flashes that recall them (clip 22's `flashC`, clip 24's `flashH`): the boats of the new clip 13 (the game's mangrove boat 1.5 x 1 x 2.5, a soul lantern on a pole at each end,
// eight more out in the mist) closing in on clip 13's clock (`closing`), and pushing off and rowing away as the new clip 20's `row` has them (`rowing`: they turn about and go east on a long stroke). Clip 0's `boats` hook
// builds the same boats by its own copy of these calls. Marks are clip 13's, in its group's frame (the world adds the place's origin and the block the group is lifted).
import * as T from 'three';
import { createBoatModel } from '../../../../boatModel.js';
import { makeFleet } from './reedHammer/fleet.js';
import { boatAt, oarsAt, FLEET, HERO } from './clip20/rout.js';
import { makeFleet13, FAR_END } from './clip13/fleet13.js';

const { PI, sin, cos, max, hypot } = Math;
export const LIFT = 1, WATER = 3.0, TOP = 5, XE = 84, SPEED = 1.7, S_LAND = -13, ROWV = 2.8, ROWS = .9;
const sm = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); }, clamp01 = x => Math.min(1, Math.max(0, x));
export const ROW0 = 24.9;   // clip 20's `row` shot begins here: the retreat the flash recalls (rout.js boatAt)

export function createHeronBoats(scene, [ROX, ROZ]) {
  const RG = (x, y, z) => new T.Vector3(ROX + x, y + LIFT, ROZ + z);
  const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(140,255,225,.95)'); gr.addColorStop(.25, 'rgba(70,220,190,.45)'); gr.addColorStop(1, 'rgba(40,180,160,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })();
  const lantern = () => { const g = new T.Group(), cage = new T.Group(), plate = new T.MeshLambertMaterial({ color: 0x2a2a30 }); for (const y of [-.14, .14]) { const p = new T.Mesh(new T.BoxGeometry(.26, .04, .26), plate); p.position.y = y; cage.add(p); }
    const core = new T.Mesh(new T.BoxGeometry(.2, .2, .2), new T.MeshBasicMaterial({ color: 0x8cf5e0 }));
    const spr = new T.Sprite(new T.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); spr.scale.setScalar(.9); g.add(cage, core, spr); return g; };
  const POLE = new T.MeshLambertMaterial({ color: 0x4a3622 });
  const lampsOn = g => { for (const [x, z] of [[-2.16, -.3], [2.16, .3]]) { const l = lantern(); l.position.set(x, 1.2, z); g.add(l); const pole = new T.Mesh(new T.BoxGeometry(.06, 1.2, .06), POLE); pole.position.set(x, .6, z); g.add(pole); } };   // (the posts stand on the hull's ends, as clip 20's do)
  const makeBoat = () => { const g = new T.Group(), bm = createBoatModel('mangrove_boat'); bm.group.scale.set(1.5, 1, 2.5); for (const o of [bm.leftOar, bm.rightOar]) o.position.z = .15; bm.group.rotation.y = PI / 2; g.add(bm.group);
    bm.group.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); lampsOn(g); g.visible = false; scene.add(g); return { g, bm }; };
  const boats = [[-9, 0], [9, 3], [-21, 6], [21, 8]].map(([z, lag], i) => ({ ...makeBoat(), z, lag, i }));
  const farBoats = FAR_END.map(([x0, z], i) => ({ ...makeBoat(), x0, z, ph: i * 1.7 }));   // (B-30: clip 13's eight far boats where clip13/fleet13.js lies them, inside the river)
  // clip 20's fleet for the retreat flash (`rowing`): its four boats above as meshes, the other nineteen drawn by reedHammer/fleet.js, every one of E's marks (clip20/rout.js boatAt)
  const FLG = new T.Group(); FLG.name = 'the fleet'; FLG.position.copy(RG(0, 0, 0)); FLG.visible = false; scene.add(FLG);
  const FL = makeFleet({ parent: FLG, n: FLEET.length - HERO }), F13 = makeFleet13(15), far = [...farBoats, { g: FLG }];
  const mark = b => ({ x: XE + 2 * (b.z === -9 ? 0 : b.z === 9 ? 1.5 : 3) + b.lag, z: b.z });
  const put = (b, x, y, z, yaw, rx, rz, stroke) => { b.g.position.copy(RG(x, y, z)); b.g.rotation.set(rx, yaw, rz); const m = stroke === null ? .1 : .5 * sin(stroke); for (const o of [b.bm.leftOar, b.bm.rightOar]) o.rotation.x = m; b.g.visible = true; };
  const api = {
    RG, boats, far, mark,
    hide() { for (const b of [...boats, ...far]) b.g.visible = false; FL.hide(); },
    /** clip 13's boats at the battle second s (-23 to -13): closing in to their marks, by clip 13's own ways (clip13/fleet13.js: on the river from the first frame, as clip 13 has them). */
    closing(s) { const t = (1 - Math.sqrt(clamp01((S_LAND - s) / 24))) * 15;
      farBoats.forEach((b, i) => { const p = F13.far(i, t); put(b, p.x, WATER + .05 * sin(s * .8 + b.ph), p.z, PI / 2, .01 * sin(s * 1.1 + b.ph), .012 * sin(s * .9 + b.ph), null); });
      boats.forEach((b, i) => { const p = F13.main(i, t); put(b, p.x, WATER + .06 * sin(s * .8 + b.z), p.z, F13.mainYaw(i, t), .02 * sin(s * 1.1 + i), .015 * sin(s * .9 + i), s < S_LAND ? s * 2.2 + i : null); }); },
    /** clip 20's retreat (B-30: its twenty-three boats on E's marks, clip20/rout.js boatAt): u seconds after the push, clip 20's second ROW0 + u: Vira's boat (0) in the lead and the others pulling away east. */
    /** where boat i (0-3) is u0 seconds after the push, in the group's frame (no boat is moved). */
    rowAt(i, u0) { const st = boatAt(i, ROW0 + u0); return { x: st.x, z: st.z, u: max(0, u0), turn: 0 }; },
    rowing(u0) {
      const t = ROW0 + u0;
      boats.forEach((b, i) => { const st = boatAt(i, t), o = oarsAt(st, i ? .5 : .42); b.g.position.copy(RG(st.x, st.y, st.z)); b.g.rotation.order = 'YXZ'; b.g.rotation.set(st.roll, st.yaw, st.pitch); b.g.visible = true;
        for (const [oar, sg] of [[b.bm.leftOar, -1], [b.bm.rightOar, 1]]) oar.rotation.set(0, sg * Math.asin(Math.min(1, Math.max(-1, .6 * sin(o.sw)))), -sg * o.tilt); });
      FLG.visible = true; FL.draw(FLEET.map((_, i) => i).slice(HERO).map(i => { const b = boatAt(i, t); return { ...b, oars: oarsAt(b) }; }), t);
      farBoats.forEach(b => { b.g.visible = false; }); },
  };
  return api;
}
