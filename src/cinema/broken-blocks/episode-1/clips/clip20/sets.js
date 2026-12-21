import * as T from 'three';
import { BLOCKS } from '../../../../../blocks.js';
import { fire, flag, EMBLEMS, citadelRuins } from '../../../../brokenSetsGemini4.js';
import { createMagicFx } from '../../../../cineMagicFx.js';
import * as K from '../common.js';

// Clip 20's places (VIII.5-VIII.7): the Eastern Keep (the world's small timber-and-cobble hall at eastPalace, a plain wooden throne, low beams, candles), and the
// realms' own places as clips 1 and 2 built them (Chu's deck, Qi's quay, Yan's rampart, Jin's yard, Qin's parade ground), each lit by its own light.
const LILY_PAD = 147;
const TREE = new Set(Object.entries(BLOCKS).filter(([n]) => /LEAVES|LOG$|WOOD$|VINE|MOSS_CARPET|LILY/.test(n)).map(([, v]) => v));
export const LIGHT_YAN = { ...K.LIGHT_I, sunI: 2.7, sunColor: 0xf3f5ff, hemiSky: 0xd2e2ff, hemiGround: 0xc4ccd8, top: 0x6f94c8, glow: 0xf2f6ff, fog: 0xe6edf4 };
const KEYS = { keep: ['eastKeep', K.LIGHT_I], chu: ['realmChu', K.LIGHT_I], qi: ['realmQi', K.LIGHT_I], yan: ['realmYan', LIGHT_YAN], jin: ['realmJin', K.LIGHT_I], qin: ['realmQin', K.LIGHT_I] };

/** `ruins`: clip 21 (B-61) also shows the Hallowed Citadel as clip 19 builds it (the city's blocks broken, the smoke): its place is built too, its ruined mesh shown instead of the whole city. */
export async function makeSets({ ruins = false, sunDirection = null } = {}) {
  const W = await K.buildWorld({ gameLand: true, merge: !ruins, places: ['eastPalace', 'chu', 'qi', 'yan', 'jin', 'qin', ...(ruins ? ['citadel'] : [])], edit: st => {
    if (ruins) for (let x = -36; x <= -12; x++) for (let z = 76; z <= 100; z++) for (let y = 20; y <= 40; y++) if (st.world.getVoxel(x, y, z)) st.world.getChunk(Math.floor(x / 16), Math.floor(z / 16))?.setVoxel((x % 16 + 16) % 16, y, (z % 16 + 16) % 16, 0); // (clip 19's: a gate tower's top stood alone over the ruined city as a gold bar)
    // B-59 (README guideline 2, "Lay the set out so the paths cannot collide"): the hall's door is made bigger in the world's own blocks, 5 m wide (x 66-70) and 4 m high (up to the roof's slab), so every head and hat that goes through it has 1.4 m over it and every body 2 m beside it
    for (let x = 66; x <= 70; x++) for (let y = 4; y <= 7; y++) { const [wx, , wz] = K.placeAt('eastPalace', [x + .5, y + .5, -34 + .5]); st.world.getChunk(Math.floor(Math.floor(wx) / 16), Math.floor(Math.floor(wz) / 16))?.setVoxel((Math.floor(wx) % 16 + 16) % 16, y, (Math.floor(wz) % 16 + 16) % 16, 0); }
    const [x0, , z0] = K.placeAt('chu', [-100, 0, 15]), [x1, , z1] = K.placeAt('chu', [-40, 0, 84]);
    for (let x = Math.floor(Math.min(x0, x1)); x <= Math.max(x0, x1); x++) for (let z = Math.floor(Math.min(z0, z1)); z <= Math.max(z0, z1); z++)
      for (let y = 3; y <= 6; y++) if (st.world.getVoxel(x, y, z) === LILY_PAD) st.world.getChunk(Math.floor(x / 16), Math.floor(z / 16))?.setVoxel((x % 16 + 16) % 16, y, (z % 16 + 16) % 16, 0);
  } });
  const { stage, meshed } = W, { scene } = stage;
  stage.groundPlane.material.color.set(0x5d7a3e);
  stage.camera.far = 700; stage.camera.updateProjectionMatrix();
  const at = place => (x, y, z) => K.placeAt(place, [x, y, z]);
  /** the top of the land under a point, in a place's own coordinates (a tree is not the ground) */
  const groundOf = place => (x, z) => { const [wx, , wz] = K.placeAt(place, [x, 0, z]), gx = Math.floor(wx), gz = Math.floor(wz); let y = stage.world.getHighestSolidY(gx, gz); while (y > 1 && TREE.has(stage.world.getVoxel(gx, y, gz))) y--; return y + 1; };
  const eastAt = at('eastPalace'), eastG = groundOf('eastPalace');
  K.gameLook(stage, sunDirection ? { sunDirection } : {}); // (clip 21: a moon below the horizon in the night scene, as clip 16 gives Qin its night sky)
  let previous = null;
  light.forget = () => { previous = null; };
  function light(site, t) {
    const [key, L] = KEYS[site] ?? KEYS.keep;
    if (site !== previous) { previous = site; K.applyLight(stage, site === 'keep' ? { ...L, exposure: (L.exposure ?? 1) * 1.25 } : L, key); }
  }
  // ---- the hall: the throne against the north wall (built round the sitter, B-59), candles; no beams
  const HALL = { x: 68, z: -36.6, floor: 4, dais: 5, out: 4 }; // (the hall's inside, from the voxels: x 65-71 and z -38 to -35, floor y 4 (a one-block dais along the back, z -38), four blocks high; its door in the south wall, x 66-70 after the edit above)
  // the throne is fitted to Ilian's sitting pose (sit: true, seat: dais + .5: measured by clip20/seat2.mjs in metres from the dais point under his hips, z forward): the thighs are level, y .35 to .61, from the hips (z 0) to the knees (z -.67); the boots hang at y .15 to .23 under them, z -.48 to -.23; the arms reach x .50 and the back of him z .24.
  // so: the seat's top is .33, just under the thighs, and ends at z -.2 (behind the knees and behind the boots); a footrest of .15 takes the boots; the back stands behind him from z .31; the arms of the chair stand outside his elbows
  const throne = new T.Group(); scene.add(throne); throne.position.set(...eastAt(68.5, HALL.dais, -37.5)); throne.rotation.y = Math.PI;
  { const wd = (c, r = .85) => new T.MeshStandardMaterial({ color: c, roughness: r }), dark = wd(0x422c1a), mid = wd(0x5c4028), cush = wd(0x6c2424);
    const box = (w, h, d, x, y, z, m) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; throne.add(o); return o; };
    box(1.092, .30, .63, 0, .15, .115, mid); box(1.084, .03, .63, 0, .315, .115, cush);   // the seat: top .33, from z -.2 back to .43 (2026-12-11, flicker fix: 4 and 8 mm narrower than the back, whose sides they shared where they run into it: the scout's FLICKER at 9.8 s)
    box(1.1, 1.3, .16, 0, .65, .39, dark);                                                    // the back
    for (const sx of [-1, 1]) box(.1, .30, .62, sx * .62, .48, .12, dark);                     // the arms of the chair, .12 outside his elbows (y .33 to .63)
    box(.7, .15, .3, 0, .075, -.35, mid); }                                                   // the footrest: top .15, under the boots
  const wood = new T.MeshStandardMaterial({ color: 0x4a2f1a, roughness: .9 });
  const candles = [[65.5, -37.5], [71.5, -37.5], [65.5, -35.4], [71.5, -35.4]].map(([x, z]) => {
    const stick = new T.Mesh(new T.BoxGeometry(.07, .32, .07), new T.MeshStandardMaterial({ color: 0xe8dcc0, roughness: .8 })); stick.position.set(...eastAt(x, HALL.floor + 1.0, z)); scene.add(stick);
    const f = fire(scene, eastAt(x, HALL.floor + 1.2, z), { size: .14, light: 0 });
    const l = new T.PointLight(0xffb066, 6, 7, 1.6); l.position.set(...eastAt(x, HALL.floor + 1.5, z)); scene.add(l);
    return { stick, f, l }; });
  const table = new T.Mesh(new T.BoxGeometry(.8, .8, .5), wood); table.position.set(...eastAt(65.5, HALL.floor + .4, -36.6)); scene.add(table);
  const fill = new T.PointLight(0xfff0d8, 9, 10, 1.4); fill.position.set(...eastAt(68.5, 7.2, -35.8)); scene.add(fill); // (the hall's daylight from its door and gaps)
  // ---- the scroll: a rolled parchment with a gold seal and a red ribbon
  function makeScroll() {
    const g = new T.Group();
    const roll = new T.Mesh(new T.CylinderGeometry(.045, .045, .36, 8), new T.MeshStandardMaterial({ color: 0xe9d9ad, roughness: .8 })); roll.rotation.z = Math.PI / 2; g.add(roll);
    const rib = new T.Mesh(new T.CylinderGeometry(.05, .05, .05, 8), new T.MeshStandardMaterial({ color: 0xb82424 })); rib.rotation.z = Math.PI / 2; g.add(rib);
    const seal = new T.Mesh(new T.BoxGeometry(.06, .06, .03), new T.MeshStandardMaterial({ color: 0xe8c040, metalness: .6, roughness: .35 })); seal.position.set(0, -.05, .05); g.add(seal);
    g.traverse(o => { if (o.isMesh) o.castShadow = true; }); scene.add(g); g.visible = false; return g;
  }
  // ---- Qi's fish barrel and Florin's ledger with its gold
  const qiAt = at('qi'), qiG = groundOf('qi');
  const barrel = new T.Group(); scene.add(barrel);
  { const wall = new T.Mesh(new T.CylinderGeometry(.42, .36, .9, 12, 1, true), new T.MeshStandardMaterial({ color: 0x6a4a2a, roughness: .9, side: T.DoubleSide })); wall.position.y = .45; barrel.add(wall);
    const fishMat = [0x7fa7c9, 0xc9a84a, 0x9bb7a8].map(c => new T.MeshStandardMaterial({ color: c, roughness: .5 }));
    for (let i = 0; i < 6; i++) { const f = new T.Mesh(new T.BoxGeometry(.3, .08, .12), fishMat[i % 3]); f.position.set(Math.cos(i * 1.1) * .2, .78 + .02 * i, Math.sin(i * 1.1) * .2); f.rotation.y = i; barrel.add(f); } }
  const lectern = new T.Group(); scene.add(lectern);
  { const m = new T.MeshStandardMaterial({ color: 0x5c4028, roughness: .9 }); const post = new T.Mesh(new T.BoxGeometry(.7, 1.0, .5), m); post.position.y = .5; lectern.add(post);
    const book = new T.Mesh(new T.BoxGeometry(.5, .06, .36), new T.MeshStandardMaterial({ color: 0xe9dcc0 })); book.position.set(-.1, 1.03, 0); lectern.add(book);
    const pile = new T.Group(); pile.position.set(.22, 1.0, 0); lectern.add(pile);
    for (let i = 0; i < 6; i++) { const ing = new T.Mesh(new T.BoxGeometry(.14, .05, .08), new T.MeshStandardMaterial({ color: 0xe8c040, metalness: .7, roughness: .3 })); ing.position.set((i % 3 - 1) * .15, .03 + .05 * Math.floor(i / 3), 0); pile.add(ing); } }
  // ---- Jin's four banners (Wei, Zhao, Han and Jin's red), the Legion's captain's sword is made by clip20.js
  const jinAt = at('jin'), jinG = groundOf('jin');
  const banners = [['#2f5f9f', 6.4], ['#2f8f4f', 8.9], ['#c98f2a', 11.4], ['#b82424', 14.2]].map(([c, x]) => { const f = flag(scene, jinAt(x, jinG(x, -75.6), -75.6), c, EMBLEMS.citadel, 3.4); f.rotation.y = Math.PI; return f; });
  // ---- the Citadel's ruins (clip 21 only): the city's own blocks broken, smoke columns standing over it (clip 19's)
  // magic-vfx's fire (cineMagicFx), one for the clip: the ruins' scars, and (clip 21, B-63) the summons burning in Qin's lava; its ground is the ruins' own mesh in the Citadel and the world's blocks elsewhere
  let ruinsAt = null;
  const fx = ruins ? createMagicFx(scene, { ground: (x, z) => (ruinsAt && x > -8 && x < 80 && z > -8 && z < 130) ? ruinsAt.ground(x, z) : stage.world.getHighestSolidY(Math.floor(x), Math.floor(z)) + 1 }) : null;
  if (ruins) {
    const citAt = (x, y, z) => K.placeAt('citadel', [x, y, z], W.layout), group = citadelRuins(scene, stage, meshed); group.userData.update(0, true); group.updateMatrixWorld(true);
    const solid = []; group.traverse(o => { if (o.isMesh && o.geometry?.attributes?.position?.count > 2000) solid.push(o); });
    const ray = new T.Raycaster(), down = new T.Vector3(0, -1, 0), memo = new Map();
    const ground = (x, z) => { const cx = Math.floor(x), cz = Math.floor(z), key = cx * 4096 + cz; if (!memo.has(key)) { ray.set(new T.Vector3(cx + .5, 40, cz + .5), down); const hit = ray.intersectObjects(solid, false)[0]; memo.set(key, hit ? Math.round(hit.point.y * 2) / 2 : 4); } return memo.get(key); };
    [[12, 58], [46, 44], [20, 36], [38, 66], [8, 24], [40, 20]].forEach(([x, z], i) => fx.fire({ t: -.9 + .12 * i, at: citAt(x, ground(x, z), z), size: 5, show: 1, cast: .15 }));
    const disc = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const p = c.getContext('2d'), r = p.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.5, 'rgba(255,255,255,.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); p.fillStyle = r; p.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })();
    const PUF = 10, puffs = [[10, 6, 56], [44, 6, 44], [22, 6, 16], [36, 6, 66], [30, 8, 0]].flatMap(([x, y, z], c) => Array.from({ length: PUF }, (_, i) => { const m = new T.Sprite(new T.SpriteMaterial({ map: disc, color: 0x4a4541, transparent: true, opacity: 0, depthWrite: false, fog: true })); scene.add(m); return { m, x, y, z, c, i }; }));
    const smoke = t => { for (const p of puffs) { const u = (t * .045 + p.i / PUF + p.c * .17) % 1; p.m.position.set(...citAt(p.x + Math.sin(p.i * 2.1 + p.c) * 1.2 + u * 14, p.y + u * 70, p.z + Math.cos(p.i * 1.7) * 1.2 - u * 5)); p.m.scale.setScalar(5 + u * 22); p.m.material.opacity = .34 * Math.min(1, u * 8) * (u > .55 ? Math.max(0, 1 - (u - .55) / .45) : 1); } };
    ruinsAt = { group, at: citAt, ground, show: (on, t) => { group.visible = on; for (const p of puffs) p.m.visible = on; if (on) { group.userData.update(t, true); smoke(t); } } };
    ruinsAt.show(false, 0);
  }
  const update = t => { fx?.update(t, stage.camera); banners.forEach((b, i) => b.userData.update(t + i * .4, .5)); candles.forEach((c, i) => c.f.userData.update?.(t + i, .5)); };
  return { stage, scene, at, W, light, update, ruinsAt, fx, groundOf, eastAt, eastG, HALL, throne, candles, makeScroll, barrel, lectern, banners, qiAt, qiG, jinAt, jinG };
}
