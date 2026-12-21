// Chu's boats at Reedford for clips 20-21 (E, 2026-12-20): clip 13's long boats (the game's mangrove boat 1.5 wide and 2.5 long), their soul lanterns, the tribute reeds, the war drum and the
// drummer in the lead boat, the boatmen, and the eight far boats out in the mist (clip13.js 102-160, copied: clip 13 is a page and cannot be imported; its numbers are kept). What is added:
// each boat's oars get a handle inboard of the oarlock (a box 1 cm thinner than the shaft, meeting it end to end), so a rower's two hands have something to pull, and a boat can be turned
// and rowed (row: the oars sweep about the oarlock, the blades in the water on the drive and out on the recovery; the rower's fists on the handles, his body swinging with the stroke).
// Everything is in the battle group's frame (x east, z south): a boat's own frame has its length along x, its bow at -x (toward the bank, as the boats came in).
import * as T from 'three';
import * as A from '../../../../cineActing.js';
import * as DR from '../../../../cineDrum.js';
import { createBoatModel } from '../../../../../boatModel.js';
const { PI, sin, cos, max, min } = Math;
export const WATER = 3.0;                                        // the Heron's surface in the group's frame (clip 13)
export const BOATS = [[-9, 0], [9, 3], [-21, 6], [21, 8]];        // [z, a head start (s)] (clip 13)
export const XE = 84;
/** Where each boat halted (clip 13 at 25.2 s; clips 14-20 keep them there): x 84, 90, 96, 98. */
export const HALT = BOATS.map(([z, lag]) => ({ x: XE + 2 * (z === -9 ? 0 : z === 9 ? 1.5 : 3) + lag, z }));
const FAR_AT = [[104, -33], [110, -15], [106, 3], [113, 17], [119, -5], [116, 31], [124, -24], [127, 11]];
const REST = A.addPose(A.POSES.restStand, { lean: .03, spine: .03, headPitch: .03 });

function lanternGlow() { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(140,255,225,.95)'); gr.addColorStop(.25, 'rgba(70,220,190,.45)'); gr.addColorStop(1, 'rgba(40,180,160,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); }

/** The boats, the drum, the drummer and the boatmen of clip 13, made in the group `mg`. */
export async function makeBoats({ mg, MKV, emptyHands }) {
  const glow = lanternGlow(), POLE = new T.MeshLambertMaterial({ color: 0x4a3622 });
  const lantern = () => { const g = new T.Group(); const cage = new T.Group(), plate = new T.MeshLambertMaterial({ color: 0x2a2a30 }); for (const y of [-.14, .14]) { const p = new T.Mesh(new T.BoxGeometry(.26, .04, .26), plate); p.position.y = y; cage.add(p); }
    const core = new T.Mesh(new T.BoxGeometry(.2, .2, .2), new T.MeshBasicMaterial({ color: 0x8cf5e0 }));
    const spr = new T.Sprite(new T.SpriteMaterial({ map: glow, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); spr.scale.setScalar(.9); g.add(cage, core, spr); return g; };
  const lampsOn = g => { for (const [x, z] of [[-2.3, -.3], [2.3, .3]]) { const l = lantern(); l.position.set(x, 1.2, z); g.add(l); const pole = new T.Mesh(new T.BoxGeometry(.06, 1.2, .06), POLE); pole.position.set(x, .6, z); g.add(pole); } };
  const HANDLE = new T.MeshLambertMaterial({ color: 0x6b4928 });
  const boat = (name, oars = true) => { const g = new T.Group(); g.name = name; const bm = createBoatModel('mangrove_boat'); bm.group.scale.set(1.5, 1, 2.5);
    for (const o of [bm.leftOar, bm.rightOar]) { o.position.z = .15; o.userData.rz = o.rotation.z;
      if (oars) { const s = o === bm.leftOar ? -1 : 1, h = new T.Mesh(new T.BoxGeometry(.4, .035, .035), HANDLE); h.name = 'oar-handle'; h.position.set(-s * .2, 0, 0); h.castShadow = true; o.add(h);
        const end = new T.Object3D(); end.name = 'grip'; end.position.set(-s * .38, 0, 0); o.add(end); o.userData.grip = end; } }
    bm.group.rotation.y = PI / 2; g.add(bm.group); bm.group.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); mg.add(g); return { g, bm }; };
  const boats = BOATS.map(([z, lag], i) => ({ ...boat('boat' + i), z, lag, i }));
  for (const b of boats) lampsOn(b.g);
  // the tribute reeds in the lead boat
  const reeds = new T.Group(); reeds.name = 'tribute reeds';
  { const green = new T.MeshLambertMaterial({ color: 0x5f8f3c }), tie = new T.MeshLambertMaterial({ color: 0x8a6a3a });
    for (let k = 0; k < 9; k++) { const bun = new T.Group(); for (let j = 0; j < 6; j++) { const st = new T.Mesh(new T.BoxGeometry(.05, .05, .9), green); st.position.set(.07 * (j % 3 - 1), .07 * (j % 2), 0); st.rotation.y = .03 * (j - 3); bun.add(st); }
      const band = new T.Mesh(new T.BoxGeometry(.24, .26, .07), tie); bun.add(band); bun.position.set(0, .36 + .17 * Math.floor(k / 3), -.3 + .3 * (k % 3)); bun.rotation.y = PI / 2 + .04 * (k % 3); reeds.add(bun); } }
  boats[0].g.add(reeds); reeds.position.set(1.6, 0, 0);
  const FAR = FAR_AT.map(([x0, z], i) => { const b = boat('farBoat' + i, false); lampsOn(b.g); b.g.visible = false; return { ...b, x0, z, ph: i * 1.7 }; });
  // the war drum in the lead boat, the drummer (clip 13's: a Chu swordsman, his hands empty but for the mallet), the boatmen
  const drum = DR.makeDrum({ name: 'war drum', radius: .5, height: .7, head: .95, sides: 16, shell: '#4a1c14', hoop: '#1c1410', stud: '#c9a544', seed: 7 });
  boats[0].g.add(drum); drum.position.set(.6, .35, 0); drum.rotation.y = -PI / 2;
  const drummer = await MKV('chuSwordsman', 5, 'drummer');
  const crew = await Promise.all([0, 1, 2, 3, 4, 6].map(k => MKV('chuSwordsman', k, 'boatman' + k)));
  for (const f of [drummer, ...crew]) emptyHands(f);
  boats[0].g.add(drummer); boats[1].g.add(crew[0], crew[1]); boats[2].g.add(crew[2], crew[3]); boats[3].g.add(crew[4], crew[5]);
  return { boats, FAR, drum, drummer, crew, reeds };
}

/** The drummer's strokes, solved with the lead boat at the group's origin (clip 13's B-13: his strokes go to the skin's points in its own frame). Returns play(t). */
export function makeDrummer(B, mg, strikes, o = {}) {
  const b0 = B.boats[0].g, keep = [mg.position.clone(), b0.position.clone(), b0.rotation.clone()];
  mg.position.set(0, 0, 0); b0.position.set(0, 0, 0); b0.rotation.set(0, 0, 0); mg.updateMatrixWorld(true); B.drum.updateMatrixWorld(true);
  const player = DR.drummer(B.drummer, { drum: B.drum, strikes, seed: 9, mallet: true, reach: .8, lift: 1, ...o });
  mg.position.copy(keep[0]); b0.position.copy(keep[1]); b0.rotation.copy(keep[2]); mg.updateMatrixWorld(true);
  return t => { const p = b0.position.clone(), r = b0.rotation.clone(); b0.position.set(0, 0, 0); b0.rotation.set(0, 0, 0); mg.updateMatrixWorld(true);
    player.play(t); b0.position.copy(p); b0.rotation.copy(r); mg.updateMatrixWorld(true); };
}

/** A boat at a place: { x, z, yaw (0: the bow toward the bank, west; PI: the bow east), sway }, its oars at a stroke phase (rad; null: shipped, resting). */
export function setBoat(b, { x, z, yaw = 0, y = WATER, s = 0 }, stroke = null) {
  b.g.position.set(x, y + .06 * sin(s * .8 + b.z), z); b.g.rotation.set(.02 * sin(s * 1.1 + b.i), yaw, .015 * sin(s * .9 + b.i)); b.g.visible = true;
  for (const o of [b.bm.leftOar, b.bm.rightOar]) { const sg = o === b.bm.leftOar ? -1 : 1;
    if (stroke === null) { o.rotation.set(.1, 0, o.userData.rz); continue; }
    // the drive (sin > 0): the blade in the water sweeping toward the bow side; the recovery: lifted and swung back
    const sw = .55 * sin(stroke), lift = .22 * max(0, -cos(stroke + PI / 2)) ;
    o.rotation.set(0, sg * sw, o.userData.rz + sg * lift); }
}

/** A boatman rowing: standing at mid-boat facing the stern, his fists on the two oar handles, his body going back on the drive. D.act poses him in the boat's frame. */
export function rowerAt(D, f, b, t, stroke, at = { x: .55, z: 0 }) {
  const lean = .1 + .22 * sin(stroke), body = A.addPose(REST, { lean, spine: .06 * sin(stroke), headPitch: -.05 - .4 * lean, hips: [0, -.03 - .03 * sin(stroke), 0] });
  const w = { phase: 0, stride: 0, x: at.x, z: at.z, yaw: -PI / 2, y: .32 };
  D.act(f, w, t, { ...body, y: .32 }); f.updateMatrixWorld(true); b.g.updateMatrixWorld(true);
  const ht = f.height ?? 2.125, out = { ...body };
  for (const [side, o] of [['L', b.bm.rightOar], ['R', b.bm.leftOar]]) { const p = f.worldToLocal(o.userData.grip.getWorldPosition(new T.Vector3()));
    Object.assign(out, A.reach(f, out, { side, at: [p.x / ht, p.y / ht, -p.z / ht], blade: null })); }
  D.act(f, w, t, { ...out, y: .32 });
}
