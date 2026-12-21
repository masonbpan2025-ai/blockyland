import fs from 'node:fs';
const P = 'src/cinema/broken-blocks/episode-1/clips/';
let s = fs.readFileSync(P + 'clip20/sets.js', 'utf8');
const rep = (a, b) => { if (!s.includes(a)) throw new Error('missing ' + a.slice(0, 70)); s = s.replace(a, b); };
rep(`import { fire, flag, humbleThrone, EMBLEMS }`, `import { fire, flag, EMBLEMS }`);
rep(`  const W = await K.buildWorld({ gameLand: true, places: ['eastPalace', 'chu', 'qi', 'yan', 'jin', 'qin'], edit: st => {`, `  const W = await K.buildWorld({ gameLand: true, places: ['eastPalace', 'chu', 'qi', 'yan', 'jin', 'qin'], edit: st => {
    // B-59 (README guideline 2, "Lay the set out so the paths cannot collide"): the hall's door is made bigger in the world's own blocks, 5 m wide (x 66-70) and 4 m high (up to the roof's slab), so every head and hat that goes through it has 1.4 m over it and every body 2 m beside it
    for (let x = 66; x <= 70; x++) for (let y = 4; y <= 7; y++) { const [wx, , wz] = K.placeAt('eastPalace', [x + .5, y + .5, -34 + .5]); st.world.getChunk(Math.floor(Math.floor(wx) / 16), Math.floor(Math.floor(wz) / 16))?.setVoxel((Math.floor(wx) % 16 + 16) % 16, y, (Math.floor(wz) % 16 + 16) % 16, 0); }`);
const a = s.indexOf('  // ---- the hall: the throne'), b = s.indexOf('  const candles =');
s = s.slice(0, a) + `  // ---- the hall: the throne against the north wall (built round the sitter, B-59), candles; no beams
  const HALL = { x: 68, z: -36.6, floor: 4, dais: 5, out: 4 }; // (the hall's inside, from the voxels: x 65-71 and z -38 to -35, floor y 4 (a one-block dais along the back, z -38), four blocks high; its door in the south wall, x 66-70 after the edit above)
  // the throne is fitted to Ilian's sitting pose (sit: true, seat: dais + .5: measured by clip20/seat2.mjs in metres from the dais point under his hips, z forward): the thighs are level, y .35 to .61, from the hips (z 0) to the knees (z -.67); the boots hang at y .15 to .23 under them, z -.48 to -.23; the arms reach x .50 and the back of him z .24.
  // so: the seat's top is .33, just under the thighs, and ends at z -.2 (behind the knees and behind the boots); a footrest of .15 takes the boots; the back stands behind him from z .31; the arms of the chair stand outside his elbows
  const throne = new T.Group(); scene.add(throne); throne.position.set(...eastAt(68.5, HALL.dais, -37.5)); throne.rotation.y = Math.PI;
  { const wd = (c, r = .85) => new T.MeshStandardMaterial({ color: c, roughness: r }), dark = wd(0x422c1a), mid = wd(0x5c4028), cush = wd(0x6c2424);
    const box = (w, h, d, x, y, z, m) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; throne.add(o); return o; };
    box(1.1, .30, .63, 0, .15, .115, mid); box(1.1, .03, .63, 0, .315, .115, cush);   // the seat: top .33, from z -.2 back to .43
    box(1.1, 1.3, .16, 0, .65, .39, dark);                                                    // the back
    for (const sx of [-1, 1]) box(.1, .30, .62, sx * .62, .48, .12, dark);                     // the arms of the chair, .12 outside his elbows (y .33 to .63)
    box(.7, .15, .3, 0, .075, -.35, mid); }                                                   // the footrest: top .15, under the boots
` + s.slice(b);
rep(`return { stage, scene, at, W, light, update, groundOf, eastAt, eastG, HALL, throne, candles, beams,`, `return { stage, scene, at, W, light, update, groundOf, eastAt, eastG, HALL, throne, candles,`);
fs.writeFileSync(P + 'clip20/sets.js', s);
let c = fs.readFileSync(P + 'clip20.js', 'utf8');
const r2 = (a, b) => { if (!c.includes(a)) throw new Error('missing ' + a.slice(0, 70)); c = c.replace(a, b); };
r2(`fig('princeIlian', 'ilian')`, `fig('emperorIlian', 'ilian')`);
r2(`the herald stoops in under the beams;`, `the herald walks in upright through the big door (B-59: no beams);`);
const h0 = c.indexOf('const stoopAt'), h1 = c.indexOf('const SEAT = ');
c = c.slice(0, h0) + `const HERALD_STAND = M('keep', 67.2, -35.6, yawTo([67.2, -35.6], [68.5, -37.4]), F);
function heraldAct(t) {
  if (t <= S.hall2 + .2) { const w = HR(t); act(herald, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase, stride: w.stride, y: F }, t, idle.herald(t)); }
  else act(herald, HERALD_STAND, t, idle.herald(t));
}
` + c.slice(h1);
fs.writeFileSync(P + 'clip20.js', c);
