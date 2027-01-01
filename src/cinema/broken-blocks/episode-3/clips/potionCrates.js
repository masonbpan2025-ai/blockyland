// The tribute of Chu in Vira's lead boat (B-22, 2026-12-21): open wooden crates of the game's potion bottles standing in straw, the same item and colours as episode 1's
// potion of eternal friendship (episode 1's brokenDressGemini4.js: the game's potion_of_harming, made by createMinecraftSword, stood upright as its GRIP.potion does),
// with a soft violet glow. They replace the bundles of green reeds of clip 13 (I-62) wherever the boat is drawn: clip 13, reedHammer/boats.js (clips 20-21), heronBoats.js (clips 22, 24).
// The boat's own frame: its length along x, the bow at -x; the crates sit at x 1.6 (where the bundles lay), clear of the war drum (x .6, radius .5) and of the stern lantern's pole (x 2.3).
// potionCrates() returns the group at once; its bottles are added when the picture has loaded (group.userData.ready resolves then: a page that draws a first frame at once awaits it).
import * as T from 'three';
import { createMinecraftSword } from '../../../minecraftWeapons.js';

const { PI } = Math, ITEM = 'potion_of_harming', LEN = .62;   // the bottle is shown at twice the held size (episode 1 held it at .36): it must be known at once in a nine-frame flash
const WOOD = new T.MeshLambertMaterial({ color: 0x9b6d3b }), WOOD_D = new T.MeshLambertMaterial({ color: 0x6f4a26 }), STRAW = new T.MeshLambertMaterial({ color: 0xdcc15c }), STRAW_D = new T.MeshLambertMaterial({ color: 0xb99a3e });
let proto = null;
async function bottle() {
  if (!proto) proto = (async () => {
    const g = await createMinecraftSword(null, ITEM, { length: LEN, depth: .09, metalness: 0, roughness: .5, hand: 'R' });
    // upright, as episode 1 turns it for Vira's hand (GRIP.potion.upright), its glass with a faint violet light of its own
    for (const c of g.children) { c.rotation.set(-PI / 4, PI / 2, 0, 'YXZ'); c.position.set(0, 0, 0); if (c.material) { c.material.emissive = new T.Color(0x4a1c78); c.material.emissiveIntensity = .35; } }
    g.updateMatrixWorld(true); const box = new T.Box3().setFromObject(g), size = box.getSize(new T.Vector3()), mid = box.getCenter(new T.Vector3());
    const pivot = new T.Group(); pivot.add(g); g.position.set(-mid.x, -box.min.y, -mid.z);
    const face = new T.Group(); face.add(pivot); if (size.x < size.z) pivot.rotation.y = PI / 2;   // its flat face toward +z, the boat's outboard side (the lens of `reeds`)
    face.userData.height = size.y; return face; })();
  return proto;
}
function glowTexture() { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(220,150,255,.85)'); gr.addColorStop(.3, 'rgba(170,90,235,.38)'); gr.addColorStop(1, 'rgba(120,50,200,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); }

/** One open crate (.86 long, .5 wide, .36 high), straw to its rim; returns { g, slots } with the bottle places on its floor of straw. */
function crate() {
  const g = new T.Group(), W = .86, D = .5, H = .36, t = .04, box = (w, h, d, m, x, y, z) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  box(W, t, D, WOOD_D, 0, t / 2, 0);                                                         // the floor
  for (const s of [-1, 1]) { for (const y of [.09, .22, .33]) { box(W, .1, t, y === .22 ? WOOD_D : WOOD, 0, y, s * (D / 2 - t / 2)); } }   // the long sides: three boards
  for (const s of [-1, 1]) for (const y of [.09, .25]) box(t, .14, D - 2 * t, WOOD, s * (W / 2 - t / 2), y, 0);                                    // the ends: two boards
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(.055, H, .055, WOOD_D, sx * (W / 2 - .0275), H / 2, sz * (D / 2 - .0275));              // the corner posts
  box(W - 2 * t, .22, D - 2 * t, STRAW, 0, .04 + .11, 0);                                    // the straw bed, up to the middle of the sides
  for (let k = 0; k < 14; k++) { const s = box(.2 + .05 * (k % 3), .018, .018, k % 2 ? STRAW : STRAW_D, -.34 + .052 * k, .3 + .02 * (k % 4), (k % 5 - 2) * .09); s.rotation.set(0, .5 * ((k * 7) % 5 - 2), .4 * ((k * 3) % 5 - 2) / 2); }  // loose straw over the top
  const slots = []; for (let i = 0; i < 3; i++) for (const [j, dz] of [[0, -.1], [1, .12]]) slots.push([-.26 + .26 * i + (j ? .1 : -.02), .27, dz]);
  return { g, slots };
}

export function potionCrates() {
  const root = new T.Group(); root.name = 'tribute potions';
  const tex = glowTexture(), spec = [[0, -.3, .0], [0, .3, .03]];   // two crates side by side across the boat
  const made = spec.map(([x, z, yaw], k) => { const c = crate(); c.g.position.set(x, .2, z); c.g.rotation.y = yaw; root.add(c.g);
    const spr = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: .22 })); spr.scale.set(1.5, .85, 1); spr.position.set(0, .5, .05); c.g.add(spr); return c; });
  root.userData.ready = bottle().then(b => { made.forEach((c, k) => c.slots.forEach(([x, y, z], i) => { const m = b.clone(true); m.position.set(x, y, z); m.rotation.y = .5 * (((i + 2 * k) * 5) % 7 - 3) / 3; const s = .9 + .1 * ((i + k) % 3) / 2; m.scale.setScalar(s); c.g.add(m); })); return root; });
  return root;
}
