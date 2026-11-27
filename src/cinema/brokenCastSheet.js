// A cast sheet for The Age of Broken Blocks (broken-cast.html): every character of brokenCast.js staged in its own
// realm's light (after the concept art: the Legion at a red dusk, the Bog-Benders by lantern in a teal swamp night, the
// Maritime in bright sea sun, the Vigil in cold snow light, Jin in plain daylight), as portraits, full figures and
// groups, for reviewing the designs before they go into the film.
// window.sheet.shoot(view) returns a PNG data URL; window.sheet.views lists the views.
import * as T from 'three';
import * as C from './brokenCast.js';

const W = 1280, H = 720;
const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setSize(W, H); renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap; renderer.outputColorSpace = T.SRGBColorSpace; renderer.toneMapping = T.ACESFilmicToneMapping;
document.body.append(renderer.domElement);
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(30, W / H, .05, 300);
const hemi = new T.HemisphereLight(0xffffff, 0x404040, 1); scene.add(hemi);
const key = new T.DirectionalLight(0xffffff, 3); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0005; Object.assign(key.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 60 }); scene.add(key, key.target);
const rim = new T.DirectionalLight(0xffffff, 1); scene.add(rim);
const lamps = [0, 1, 2].map(() => { const l = new T.PointLight(0xffa040, 0, 9, 1.6); scene.add(l); const b = new T.Mesh(new T.BoxGeometry(.3, .4, .3), new T.MeshBasicMaterial({ color: new T.Color(0xffa040).multiplyScalar(3) })); scene.add(b); return { l, b }; });

// the set: a floor and a battlement behind, recoloured per realm
const floorMat = new T.MeshStandardMaterial({ roughness: .95 }), wallMat = new T.MeshStandardMaterial({ roughness: 1 });
const tex = (c, seed) => { const cv = document.createElement('canvas'); cv.width = cv.height = 16; const p = cv.getContext('2d'); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const k = .82 + ((x * 73 + y * 151 + seed * 17) % 37) / 37 * .36; const col = new T.Color(c).multiplyScalar(k); p.fillStyle = `#${col.getHexString()}`; p.fillRect(x, y, 1, 1); } const t = new T.CanvasTexture(cv); t.magFilter = T.NearestFilter; t.colorSpace = T.SRGBColorSpace; return t; };
const floor = new T.Mesh(new T.BoxGeometry(60, 1, 60), floorMat); floor.position.y = -.5; floor.receiveShadow = true; scene.add(floor);
const blocks = [];
for (let i = 0; i < 26; i++) for (let k = 0; k < 4; k++) { if (k === 3 && i % 2) continue; const b = new T.Mesh(new T.BoxGeometry(1, 1, 1), wallMat); b.position.set(-13 + i, .5 + k, 4.5); b.receiveShadow = b.castShadow = true; scene.add(b); blocks.push(b); }
const STAGES = {
  legion: { bg: 0xc87a48, fog: [0xb86a40, 10, 34], sky: 0xffb070, ground: 0x3a2e2a, hemi: [0xffc090, 0x3a2420, 1.1], key: [0xffa060, 3.4, [-4, 3, -8]], rim: [0xff6a30, 1.5, [5, 3, 6]], floor: 0x4a4440, wall: 0x2e2a2c, lamps: 6, exposure: 1.1 },
  swamp: { bg: 0x23403e, fog: [0x2a4a48, 7, 26], hemi: [0x6a9a98, 0x1a2a20, .9], key: [0x8ac8c0, 1.4, [4, 6, -6]], rim: [0x5ab0a8, 1.2, [-5, 3, 6]], floor: 0x4a3a26, wall: 0x4a5a3e, lamps: 9, exposure: 1.3 },
  coast: { bg: 0x9ad0f0, fog: [0xd8eef8, 20, 60], hemi: [0xe0f0ff, 0xd8c8a0, 1.6], key: [0xfff2d8, 3.8, [-5, 8, -6]], rim: [0xc8e8ff, 1.2, [5, 4, 6]], floor: 0xe8dcb4, wall: 0xd8c890, lamps: 0, exposure: 1.0 },
  snow: { bg: 0x8a98ac, fog: [0xa8b4c4, 9, 30], hemi: [0xc8d4e8, 0x8a94a8, 1.3], key: [0xc8d8f0, 1.8, [4, 6, -7]], rim: [0xffb070, 1.2, [-5, 2, 4]], floor: 0xe8eef4, wall: 0x4a4e58, lamps: 5, exposure: 1.1 },
  plains: { bg: 0xa8c8e8, fog: [0xc8d8e8, 22, 70], hemi: [0xe0ecff, 0x8a8268, 1.4], key: [0xfff4e0, 3.4, [-6, 9, -5]], rim: [0xd8e8ff, 1, [5, 4, 6]], floor: 0xb8b0a0, wall: 0x9a968a, lamps: 0, exposure: 1.0 },
  court: { bg: 0xd8c0a0, fog: [0xd0b898, 18, 60], hemi: [0xfff0e0, 0x8a6a50, 1.3], key: [0xffe8c8, 3.2, [-6, 8, -6]], rim: [0xffd8a0, 1, [5, 4, 6]], floor: 0xd8d0c0, wall: 0xa8a49a, lamps: 0, exposure: 1.0 },
  void: { bg: 0x1a0c28, fog: [0x2a1440, 8, 30], hemi: [0x8a5ac8, 0x140a1c, 1.0], key: [0xc89aff, 1.8, [-4, 5, -7]], rim: [0xe07aff, 2, [5, 3, 6]], floor: 0x2a2228, wall: 0x141018, lamps: 0, exposure: 1.3 },
};
function stage(name) {
  const s = STAGES[name];
  scene.background = new T.Color(s.bg); scene.fog = new T.Fog(...s.fog);
  hemi.color.set(s.hemi[0]); hemi.groundColor.set(s.hemi[1]); hemi.intensity = s.hemi[2];
  key.color.set(s.key[0]); key.intensity = s.key[1]; key.position.set(...s.key[2]); rim.color.set(s.rim[0]); rim.intensity = s.rim[1]; rim.position.set(...s.rim[2]);
  floorMat.map = tex(s.floor, 1); floorMat.map.repeat.set(60, 60); floorMat.map.wrapS = floorMat.map.wrapT = T.RepeatWrapping; floorMat.needsUpdate = true;
  wallMat.map = tex(s.wall, 2); wallMat.needsUpdate = true;
  lamps.forEach(({ l, b }, i) => { l.intensity = s.lamps; b.visible = s.lamps > 0; const p = [[-4.5, 3.3, 3.7], [4.5, 3.3, 3.7], [.5, 3.3, 3.7]][i]; l.position.set(...p); b.position.set(p[0], p[1] - .3, p[2]); });
  renderer.toneMappingExposure = s.exposure;
}

const EXPR = { stern: { browTilt: .8, browY: .2, eyeOpen: 1 }, proud: { browTilt: -.2, browY: -.3, eyeOpen: .7 }, cold: { browTilt: .5, eyeOpen: .6 }, sly: { browTilt: .4, eyeOpen: .6, asym: .8 }, sad: { browTilt: -.8, eyeOpen: .8 }, calm: { eyeOpen: 1 }, menace: { eyeOpen: 1.1 } };
const P = {
  // name: [maker, realm stage, expression, pose]
  ignis: [C.ignis, 'legion', 'stern', { armR: [2.9, .25], elbowR: .2, armL: [.5, -.35], elbowL: .5 }], pillager: [() => C.pillager(0), 'legion', 'stern', { armR: [.9, .15], elbowR: .7, armL: [.9, -.15], elbowL: 1.1 }],
  vira: [C.vira, 'swamp', 'sly', { armR: [1.4, .1], elbowR: .5, armL: [.9, .2], elbowL: 1.5 }], bog: [() => C.bogBender(0), 'swamp', 'stern', { armL: [1.5, .2], elbowL: .1, armR: [1.5, -.4], elbowR: 1.4 }], boatman: [() => C.bogBender(4, 'mail'), 'swamp', 'calm', {}],
  florin: [C.florin, 'coast', 'proud', { armR: [1.6, .4], elbowR: .4 }], mariner: [() => C.mariner(0), 'coast', 'stern', {}],
  aaron: [C.aaron, 'snow', 'cold', { armL: [1.4, .2], elbowL: .2 }], northman: [() => C.northman(1), 'snow', 'stern', {}],
  george: [C.george, 'plains', 'proud', { armR: [.4, .15], elbowR: .3 }], tusker: [C.tusker, 'plains', 'stern', { armR: [.6, .25], elbowR: .5 }], warden: [() => C.warden(0), 'plains', 'stern', {}], piglin: [() => C.piglin(1), 'plains', 'stern', {}],
  king: [C.king, 'court', 'proud', { armL: [.5, -.25], elbowL: .9 }], selene: [C.selene, 'court', 'cold', {}], glint: [C.glint, 'court', 'sly', { armL: [.9, .2], armR: [.9, -.2], elbowL: 1.6, elbowR: 1.6 }], bram: [C.bram, 'court', 'stern', { armR: [1.2, .1], elbowR: .6 }], guard: [() => C.guard(2, 'spear'), 'court', 'stern', {}], pell: [C.pell, 'court', 'sad', {}],
  mordrek: [C.mordrek, 'void', 'stern', {}], maren: [C.maren, 'court', 'sad', {}], voidlord: [C.voidlord, 'void', 'menace', { armR: [2.4, .3], elbowR: .3 }], ender: [() => C.endWalker(3), 'void', 'menace', {}],
};
const built = {}, extras = [];
const get = name => built[name] ??= (() => { const f = P[name][0](); scene.add(f); return f; })();
const place = (name, x, z, yaw = 0, more = {}, f = get(name)) => { const [, , ex, q] = P[name]; f.visible = true; f.poseFn(f, { x, z, yaw, breathe: 1, ...q, ...more }); f.face.set({ ...EXPR[ex] }); return f; };
const extra = (k, make) => extras[k] ??= (() => { const f = make(); scene.add(f); return f; })();
const head = f => { f.updateMatrixWorld(true); return f.head.getWorldPosition(new T.Vector3()).add(new T.Vector3(0, .3 * f.scale.y, 0)); };
const views = {};
// figures face −z at yaw 0: the camera stands on the −z side
for (const name of Object.keys(P)) {
  views[`${name}-portrait`] = () => { stage(P[name][1]); const f = place(name, 0, 0, -.35); const h = head(f); camera.fov = 20; camera.position.set(h.x - .8, h.y + .1, h.z - 2.8); camera.lookAt(h.x, h.y - .2, h.z); };
  views[`${name}-full`] = () => { stage(P[name][1]); const f = place(name, 0, 0, -.4); const h = head(f); camera.fov = 30; camera.position.set(-1.8, h.y * .5, -5.6); camera.lookAt(0, h.y * .48, 0); };
}
const shot = (pos, look, fov = 34) => { camera.fov = fov; camera.position.set(...pos); camera.lookAt(...look); };
views.legion = () => { stage('legion'); place('ignis', 0, 0, 0); [[-1.4, .7], [1.4, .7], [-2.7, 1.3], [2.7, 1.3]].forEach(([x, z], k) => { const f = extra(`p${k}`, () => C.pillager(k + 1, k === 3 ? 'pike' : 'crossbow')); place('pillager', x, z, x > 0 ? -.2 : .2, {}, f); }); shot([0, 1.1, -6.6], [0, 2.1, 0]); };
views.bogbenders = () => { stage('swamp'); place('vira', 0, 0, 0); [[-1.6, .5, 0], [1.6, .6, 1], [3, 1.2, 2]].forEach(([x, z, k]) => place('bog', x, z, x < 0 ? .3 : -.4, k === 1 ? { armL: [1.6, -.2], elbowL: .1, armR: [1.6, .4], elbowR: 1.5 } : {}, extra(`b${k}`, () => C.bogBender(k)))); place('boatman', -3, 1.4, .3); shot([0, 1.2, -7.2], [0, 1.6, 0]); };
views.maritime = () => { stage('coast'); place('florin', 0, 0, 0); [[-1.4, .4], [1.4, .4]].forEach(([x, z], k) => place('florin', x, z, x < 0 ? .3 : -.3, { armR: [.4, .1] }, extra(`m${k}`, () => C.florin({ name: `merchant${k}`, hat: k ? '#ece6da' : '#c8a030' })))); [[-3, 1.3], [3, 1.3]].forEach(([x, z], k) => place('mariner', x, z, x < 0 ? .4 : -.4, {}, extra(`g${k}`, () => C.mariner(k)))); shot([0, 1.4, -7.6], [0, 1.5, 0]); };
views.vigil = () => { stage('snow'); place('aaron', 0, 0, 0); [[-1.5, .6], [1.5, .6], [2.9, 1.4]].forEach(([x, z], k) => place('northman', x, z, x < 0 ? .3 : -.3, {}, extra(`n${k}`, () => C.northman(k)))); shot([-.6, 1.3, -6.8], [0, 1.6, 0]); };
views.jin = () => { stage('plains'); place('george', -.9, 0, .1); place('tusker', 1, .2, -.1); [[-2.6, .9], [3, 1.1]].forEach(([x, z], k) => place('warden', x, z, x < 0 ? .3 : -.3, {}, extra(`w${k}`, () => C.warden(k)))); [[-1.8, 2.2], [2.1, 2.4]].forEach(([x, z], k) => place('piglin', x, z, x < 0 ? .2 : -.2, {}, extra(`pg${k}`, () => C.piglin(k)))); shot([0, 1.4, -7.4], [0, 1.7, 0]); };
views.citadel = () => { stage('court'); place('king', 0, 0, 0); place('selene', 1.2, .3, -.2); place('glint', -1.2, .3, .2); place('bram', -2.5, .8, .2); place('guard', 2.5, .8, -.2); place('pell', 3.7, 1.3, -.3); shot([-.6, 1.3, -8.4], [0, 1.6, 0]); };
views.invaders = () => { stage('void'); place('voidlord', 0, 0, 0); place('ender', 1.7, .6, -.2); place('mordrek', -1.8, .4, .3); place('ender', 3.3, 1.2, -.3, {}, extra('e2', () => C.endWalker(5))); shot([0, 1.4, -8.6], [0, 2, 0]); };
window.sheet = {
  views: Object.keys(views),
  shoot(view) { for (const f of [...Object.values(built), ...Object.values(extras)]) f.visible = false; views[view](); camera.updateProjectionMatrix(); renderer.render(scene, camera); return renderer.domElement.toDataURL('image/png'); },
  ready: true,
};
