// The red bow of command (彤弓), NOTES B-29 (2026-12-21): the Emperor's gift that makes Haldor the Leader of all Lords. The user's reference: build-critic/red-bow-B29/user/reference-gemini.png.
// One voxel model (cells of 1.8 cm, every outer face drawn once, so no two surfaces lie in one plane): red lacquered dragon bodies for limbs, gold spines and cloud scrolls, a gold dragon's head at each end
// (open jaws, teeth, red eyes, horns, a mane), a jade grip with rubies between gold collars, bead tassels that hang straight down whichever way the bow is held, a string that glows from red to gold, and sparkles
// that are born on the bow and rise. Everything that moves is a function of `t` alone.
//
//   const bow = makeRedBow({ scale: .9 });          bow.group: the bow's own frame: +Y along it, +X its back (away from the string), the grip's middle at 0
//   holdRedBow(bow, fig, { side: 'R', along, back })  AFTER the figure is posed: the grip in the fist, pointed in the FIGURE's frame ([right, up, forward])
//   bow.update(t)                                    the glow, the sparkles, the tassels
import * as T from 'three';

const C = .018, Y_HEAD = 41, X_HEAD = -8;            // a cell; the row where the head starts; the head's middle column
const hash = (a, b = 0, c = 0) => { let h = Math.imul(a * 374761393 + b * 668265263 + c * 2147483647 | 0, 1274126177); h ^= h >>> 13; h = Math.imul(h, 1103515245); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
const MAT = { red: 0, gold: 1, jade: 2, glow: 3 };
const PAL = { R: ['red', 0xb3161c], r: ['red', 0x8c0f16], q: ['red', 0xd42a26], G: ['gold', 0xe2a92f], g: ['gold', 0xb57a1c], L: ['gold', 0xffd766], J: ['jade', 0xcfe8dc], j: ['jade', 0xb2d6c8], K: ['jade', 0xe8f6ee],
  T: ['jade', 0xfffaf0], M: ['red', 0x5a0a10], E: ['glow', 0xff2a1c], B: ['glow', 0xff2038] };
// the middle line of a limb from the grip out (cells): forward past the collar, back toward the string, up into the neck
const LINE = [[0, 0], [13, 0], [19, 3], [25, 4.4], [31, 1.5], [36, -4], [40, -7.6], [44, -8]];
const lineAt = y => { let i = 0; while (i < LINE.length - 2 && y > LINE[i + 1][0]) i++; const p = LINE[Math.max(0, i - 1)], a = LINE[i], b = LINE[i + 1], n = LINE[Math.min(LINE.length - 1, i + 2)], w = b[0] - a[0], u = (y - a[0]) / w;
  const ma = (b[1] - p[1]) / Math.max(1, b[0] - p[0]) * w, mb = (n[1] - a[1]) / Math.max(1, n[0] - a[0]) * w, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * a[1] + (u3 - 2 * u2 + u) * ma + (3 * u2 - 2 * u3) * b[1] + (u3 - u2) * mb; };
// a head from the side, its snout's tip first; the string's side at the left, the crest at the right (. empty; w: half its width in cells for that row)
const HEAD = [
  ['.......GGL...', 1], ['......GGGLL..', 2], ['.G...TMGGGL..', 2], ['.GG.TMMGGGL..', 2], ['.GGGTMMGGGGL.', 3], ['.gGGMMGGGGGL.', 3], ['.gGGMGGGEEGLL', 3], ['..gGGGGGEEGLL', 4],
  ['..gGGGGGGGGLL', 4], ['.ggGGGGGGGGG.', 4], ['..ggGGGGGGG..', 4], ['...gGGGGGGG..', 3],
];
const SCROLL = ['.GGGG..', 'G....G.', 'G.GG.G.', 'G.G..G.', 'G.GGGG.', 'G......', '.GGGGGG'];

function voxels() {
  const V = new Map(), put = (x, y, z, k) => V.set(`${Math.round(x)},${Math.round(y)},${Math.round(z)}`, k);
  for (const s of [1, -1]) {
    const P = (x, y, z, k) => put(x, s > 0 ? y : -y - 1, z, k);      // (the lower half is the upper one mirrored about the grip's middle)
    // the jade grip, its gold flecks and rubies (the fist hides the middle 6 cells each way), the collars
    for (let y = 0; y < 11; y++) for (let x = -4; x <= 4; x++) for (let z = -4; z <= 4; z++) { if (Math.abs(x) === 4 && Math.abs(z) === 4) continue;
      const h = hash(x + 9, y, z + 9); P(x, y, z, h < .1 && y > 1 ? 'G' : Math.abs(x) === 3 && Math.abs(z) === 4 ? 'K' : h < .4 ? 'j' : 'J'); }
    for (const z of [-5, 5]) for (let x = -2; x <= 2; x++) for (let y = 6; y <= 10; y++) if (Math.abs(x) + Math.abs(y - 8) <= 2) P(x, y, z, Math.abs(x) + Math.abs(y - 8) <= 1 ? 'B' : 'G');
    for (let y = 11; y < 14; y++) { const w = y === 12 ? 5 : 6; for (let x = -w; x <= w; x++) for (let z = -w; z <= w; z++) if (!(Math.abs(x) === w && Math.abs(z) === w)) P(x, y, z, y === 12 ? 'g' : (x + z) % 3 ? 'G' : 'L'); }
    for (const [x, z] of [[6, 0], [6, 3], [6, -3], [0, 6], [0, -6], [4, 6], [4, -6]]) for (let y = 14; y < (x === 6 && !z ? 19 : 16); y++) P(x + (y > 16 ? 1 : 0), y, z, y > 15 ? 'L' : 'G');
    // the limb: the dragon's body, scaled in three reds, thinner toward the neck; a gold belly line, the spines on its back
    for (let y = 14; y < Y_HEAD + 2; y++) { const cx = lineAt(y + .5), sl = Math.abs(lineAt(y + 1) - lineAt(y)), k = (y - 14) / (Y_HEAD - 14), hw = (4.6 - 1.5 * k) * Math.hypot(1, sl), hz = Math.round(4 - 1.2 * k);
      const a = Math.round(cx - hw), b = Math.round(cx + hw);
      for (let x = a; x <= b; x++) for (let z = -hz; z <= hz; z++) { if ((x === a || x === b) && Math.abs(z) === hz) continue; const n = ((y + Math.abs(z) + x) % 4 + 4) % 4; P(x, y, z, x === a && Math.abs(z) < hz - 1 ? (y % 3 ? 'G' : 'g') : n === 0 ? 'r' : n === 2 && hash(x, y, z) < .7 ? 'q' : 'R'); }
      const sp = y % 5; if (y > 18 && y < Y_HEAD - 1) for (let u = 1; u <= [3, 2, 1, 0, 0][sp]; u++) for (let z = -1; z <= 1; z++) if (u < 3 || !z) P(b + u, y, z, u > 1 ? 'L' : 'G');
      // the cloud scrolls, one cell proud of each side, following the limb
      for (const y0 of [18, 27]) { const r = SCROLL[y - y0]; if (r) for (let c = 0; c < 7; c++) if (r[c] === 'G') for (const z of [-hz - 1, hz + 1]) { const x = Math.round(cx) + c - 3; if (x > a && x < b + 1) P(x, y, z, (c + y) % 3 ? 'G' : 'L'); } } }
    // the head
    HEAD.forEach(([row, w], i) => { const y = Y_HEAD + HEAD.length - 1 - i; for (let c = 0; c < row.length; c++) { const k = row[c]; if (k === '.') continue; const x = X_HEAD + c - 6, narrow = c < 4 ? Math.max(1, w - 1) : c > 10 ? Math.max(1, w - 2) : w;
      for (let z = -narrow; z <= narrow; z++) { const out = Math.abs(z) === narrow; if (k === 'E') P(x, y, z, out ? 'E' : 'G'); else if (k === 'T') { if (out) P(x, y, z, 'T'); else P(x, y, z, 'M'); } else P(x, y, z, k === 'G' && hash(x, y, z) < .16 ? 'L' : k); } } });
    for (const z of [-1, 1]) { P(X_HEAD - 5, Y_HEAD + 10, z, 'T'); P(X_HEAD - 2, Y_HEAD + 9, 2 * z, 'T'); }                                     // (the fangs)
    for (const sz of [-1, 1]) {
      const stroke = (pts, thick, tip) => { const cells = []; pts.forEach((p, i) => { if (!i) { cells.push(p); return; } let q = [...pts[i - 1]]; const n = Math.max(...p.map((v, a) => Math.abs(v - q[a])));
        for (let u = 1; u <= n; u++) { const to = pts[i - 1].map((v, a) => Math.round(v + (p[a] - v) * u / n)); for (const a of [1, 0, 2]) if (to[a] !== q[a]) { q = [...q]; q[a] = to[a]; cells.push(q); } } });      // (one axis at a time: every cell shares a face with the last)
        cells.forEach(([x, y, z], i) => { const k = i > cells.length - tip ? 'L' : 'G'; P(X_HEAD + x, Y_HEAD + y, sz * z, k); if (thick && i < cells.length * .7) { P(X_HEAD + x + 1, Y_HEAD + y, sz * z, k); P(X_HEAD + x, Y_HEAD + y, sz * (z + 1), 'g'); } }); };
      stroke([[3, 6, 4], [6, 6, 4]], false, 2);                       // the brow over the eye
      stroke([[4, 3, 3], [9, 1, 4], [13, -4, 5], [16, -5, 6], [18, -2, 7]], true, 6);      // a horn, swept back and up
      stroke([[10, 0, 5], [12, 4, 6]], false, 2);                     // its branch
      stroke([[1, 2, 5], [1, -4, 6]], true, 2); stroke([[-3, 2, 4], [-4, -3, 6]], false, 2);      // the mane
      stroke([[0, 10, 3], [0, 9, 6]], false, 2);                      // a whisker
    }
  }
  return V;
}
const FACES = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
function meshes() {
  const V = voxels(), out = [0, 1, 2, 3].map(() => ({ p: [], n: [], c: [], i: [] })), col = new T.Color();
  for (const [key, k] of V) { const [x, y, z] = key.split(',').map(Number), [m, hex] = PAL[k], o = out[MAT[m]];
    for (const [dx, dy, dz] of FACES) { if (V.has(`${x + dx},${y + dy},${z + dz}`)) continue; const u = dx ? [0, 1, 0] : dy ? [0, 0, 1] : [1, 0, 0], v = dx ? [0, 0, 1] : dy ? [1, 0, 0] : [0, 1, 0], d = dx + dy + dz, b = o.p.length / 3;
      // (y is counted from the cell's lower face: the halves meet at 0; x and z from its middle)
      for (const [a, e] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { o.p.push((x + (dx + u[0] * a + v[0] * e) / 2) * C, (y + .5 + (dy + u[1] * a + v[1] * e) / 2) * C, (z + (dz + u[2] * a + v[2] * e) / 2) * C); o.n.push(dx, dy, dz);
        col.set(hex).multiplyScalar(.94 + .12 * hash(x, y, z)); o.c.push(col.r, col.g, col.b); }
      o.i.push(...(d > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]).map(q => b + q)); } }
  return out.map(o => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(o.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(o.n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(o.c, 3)); g.setIndex(o.i); return g; });
}
let GEO = null;

// the light in the air: soft glows on the bow and pixel sparkles born on it that rise, in one draw. Straight up is the world's up, whatever way the bow is held.
const VERT = `attribute vec3 iBase; attribute vec4 iSeed; attribute vec3 iCol; attribute float iKind; uniform float t; uniform float unit; varying vec2 vUv; varying vec4 vC; varying float vKind;
void main() { vUv = uv; vKind = iKind; vec4 w = modelMatrix * vec4(iBase, 1.); float a, size;
  if (iKind > .5) { float life = fract(t / (1.3 + 1.1 * iSeed.y) + iSeed.x); a = smoothstep(0., .12, life) * (1. - smoothstep(.55, 1., life)); float tw = .72 + .28 * sin(t * (9. + 6. * iSeed.z) + iSeed.w * 40.);
    w.xyz += unit * vec3(.07 * sin(t * 1.7 + iSeed.w * 30.) + .1 * (iSeed.z - .5), .03 + .42 * life * (.5 + iSeed.y), .07 * cos(t * 1.4 + iSeed.x * 30.) + .1 * (iSeed.w - .5)); size = unit * (.045 + .075 * iSeed.w * iSeed.w) * tw; a *= tw; }
  else { a = iSeed.z > .5 ? .34 + .2 * sin(t * 4. - iBase.y * 6.) : .2 + .05 * sin(t * 2.6 + iSeed.x * 6.28); size = unit * iSeed.y; }
  vC = vec4(iCol, a); vec4 mv = viewMatrix * w; mv.xy += position.xy * size; if (iKind > .5) mv.z += .02; gl_Position = projectionMatrix * mv; }`;
const FRAG = `uniform float expo; varying vec2 vUv; varying vec4 vC; varying float vKind;
void main() { float a; vec3 c = vC.rgb; float cover;
  if (vKind > .5) { vec2 q = abs(floor(vUv * 9.) - 4.); float m = q.x + q.y; a = (q.x < .5 || q.y < .5) ? 1. - m * .17 : (m < 2.5 ? .55 : 0.); c = mix(c, vec3(1., .97, .82), step(m, 1.5)); cover = .8; }
  else { float d = length(vUv - .5) * 2.; a = pow(max(0., 1. - d), 2.2); cover = 0.; }
  a *= vC.a; if (a < .004) discard; gl_FragColor = vec4(c * a * expo, a * cover); }`;
const stringX = (X_HEAD - 4) * C, stringY = (Y_HEAD + 1) * C;

export function makeRedBow({ scale = .9, sparks = 46, glow = 1 } = {}) {
  GEO ??= meshes();
  const group = new T.Group(); group.name = 'the red bow of command'; group.scale.setScalar(scale);
  const std = o => new T.MeshStandardMaterial({ vertexColors: true, ...o });
  const mats = [std({ roughness: .72, metalness: 0, emissive: 0x6a0508, emissiveIntensity: .5 }), std({ roughness: .66, metalness: .05, emissive: 0x7a4a08, emissiveIntensity: .6 }), std({ roughness: .6, metalness: 0, emissive: 0x2c4a40, emissiveIntensity: .4 }), new T.MeshBasicMaterial({ vertexColors: true })];
  GEO.forEach((g, i) => { const m = new T.Mesh(g, mats[i]); m.name = 'red bow ' + Object.keys(MAT)[i]; m.castShadow = m.receiveShadow = i < 3; m.userData.compact = false; group.add(m); });
  // the string: red at the jaws, gold in the middle, straight from jaw to jaw
  const sg = new T.BoxGeometry(.016, 2 * stringY, .016, 1, 12, 1), sp = sg.attributes.position, sc = new Float32Array(sp.count * 3), A = new T.Color(0xff3020), B = new T.Color(0xffe07a), k = new T.Color();
  for (let i = 0; i < sp.count; i++) { k.copy(B).lerp(A, Math.min(1, Math.abs(sp.getY(i)) / stringY) ** 1.6); sc.set([k.r, k.g, k.b], i * 3); }
  sg.setAttribute('color', new T.BufferAttribute(sc, 3)); const string = new T.Mesh(sg, new T.MeshBasicMaterial({ vertexColors: true })); string.name = 'red bow string'; string.position.x = stringX; string.userData.compact = false; group.add(string);
  // the tassels: two a head, beads of red, gold and turquoise
  const bead = (g, y, r, h, c) => { const m = new T.Mesh(new T.BoxGeometry(r, h, r), new T.MeshStandardMaterial({ color: c, roughness: .5 })); m.position.y = y; m.castShadow = true; m.userData.compact = false; g.add(m); };
  const tassels = [];
  for (const s of [1, -1]) for (const z of [-1, 1]) { const g = new T.Group(); g.name = 'red bow tassel'; g.position.set((X_HEAD - 5) * C, s * (Y_HEAD + 4) * C, z * 3 * C); let y = -.012;
    for (const [h, r, c] of [[.024, .012, 0xe2a92f], [.03, .03, 0xc01c22], [.018, .036, 0xffd766], [.026, .03, 0x2fb3a4], [.018, .036, 0xffd766], [.026, .03, 0xc01c22], [.055, .024, 0xe2a92f], [.05, .034, 0xb3161c]]) { bead(g, y - h / 2, r, h, c); y -= h; }
    group.add(g); tassels.push(g); }
  // the glow and the sparkles
  const base = new T.PlaneGeometry(1, 1), g = new T.InstancedBufferGeometry(); g.index = base.index; g.setAttribute('position', base.attributes.position); g.setAttribute('uv', base.attributes.uv);
  const HALO = [[0, .3], [.25, .42], [-.25, .42], [.5, .46], [-.5, .46], [.8, .55], [-.8, .55], ...Array.from({ length: 13 }, (_, i) => [(i - 6) / 6.2 * stringY, .24, 1])], n = HALO.length + sparks, iB = new Float32Array(n * 3), iS = new Float32Array(n * 4), iC = new Float32Array(n * 3), iK = new Float32Array(n);
  const gold = new T.Color(0xffc23c), rose = new T.Color(0xff5a3a);
  for (let i = 0; i < n; i++) { const halo = i < HALO.length, h = q => hash(i, q, 5); let y, x, c;
    if (halo) { const [u, r, onString] = HALO[i]; y = u; x = onString ? stringX : lineAt(Math.min(44, Math.abs(y) / C)) * C; iS.set([h(1), r, onString ? 1 : 0, 0], i * 4); c = onString ? (Math.abs(u) > .5 ? rose : gold) : i % 2 ? rose : gold; }
    else { y = (h(1) - .5) * 1.8; x = h(2) < .45 && Math.abs(y) < stringY ? stringX : lineAt(Math.min(44, Math.abs(y) / C)) * C; iS.set([h(3), h(4), h(5), h(6)], i * 4); c = h(7) < .7 ? gold : rose; }
    iB.set([x, y, halo ? 0 : (h(8) - .5) * .14], i * 3); iC.set([c.r, c.g, c.b], i * 3); iK[i] = halo ? 0 : 1; }
  for (const [a, b, m] of [['iBase', iB, 3], ['iSeed', iS, 4], ['iCol', iC, 3], ['iKind', iK, 1]]) g.setAttribute(a, new T.InstancedBufferAttribute(b, m)); g.instanceCount = n;
  const U = { t: { value: 0 }, unit: { value: scale }, expo: { value: glow } };
  const air = new T.Mesh(g, new T.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: U, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor }));
  air.name = 'red bow light'; air.frustumCulled = false; air.renderOrder = 11; Object.assign(air.userData, { noFrame: true, compact: false }); air.raycast = () => {};
  air.onBeforeRender = r => { U.expo.value = glow / Math.max(.3, r.toneMappingExposure || 1); U.unit.value = air.matrixWorld.getMaxScaleOnAxis(); }; group.add(air);
  const _q = new T.Quaternion(), _w = new T.Quaternion(), _e = new T.Euler();
  const update = t => { U.t.value = t; string.material.color.setScalar(1 + .25 * Math.sin(t * 3.1)); group.updateWorldMatrix(true, false); group.getWorldQuaternion(_q).invert();
    tassels.forEach((x, i) => x.quaternion.copy(_q).multiply(_w.setFromEuler(_e.set(.09 * Math.sin(t * 2.3 + i * 1.3), 0, .11 * Math.sin(t * 1.9 + i * 2.1))))); };
  update(0);
  return { group, update, string, air, tassels, length: 2 * (Y_HEAD + 12) * C * scale };
}

const _a = new T.Vector3(), _b = new T.Vector3(), _c = new T.Vector3(), _m = new T.Matrix4(), _p = new T.Quaternion(), _f = new T.Quaternion();
/** The bow in a fist, after the figure is posed: `along` where its upper head points, `back` where its back looks (the string is on the other side), both [right, up, forward] in the figure's own frame. */
export function holdRedBow(bow, fig, { side = 'R', along = [-.77, .64, 0], back = [.49, .59, -.64] } = {}) {
  const hand = fig['hand' + side], fist = fig['fist' + side] ?? hand; if (bow.group.parent !== hand) hand.add(bow.group);
  fig.updateWorldMatrix(true, true); _a.set(along[0], along[1], -along[2]).normalize(); _b.set(back[0], back[1], -back[2]); _b.addScaledVector(_a, -_b.dot(_a)).normalize(); _c.crossVectors(_b, _a);
  _f.setFromRotationMatrix(_m.makeBasis(_b, _a, _c)).premultiply(fig.getWorldQuaternion(_p)); bow.group.quaternion.copy(hand.getWorldQuaternion(_p).invert().multiply(_f));
  if (fist.geometry) { fist.geometry.computeBoundingBox(); fist.geometry.boundingBox.getCenter(_a); } else _a.set(0, 0, 0);
  bow.group.position.copy(hand.worldToLocal(fist.localToWorld(_a))); bow.group.updateMatrixWorld(true);
}
