// Cast sheet renderer for Gemini 4 Hydrogen character designs (brokenCastGemini4.js).
// Stages every character in its realm's atmosphere and lighting for portraits, full-body 3/4 shots, and faction lineups.
import * as T from 'three';
import * as C from '../../brokenCastGemini4.js';

const W = 1280, H = 720;
const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H);
renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFShadowMap;
renderer.outputColorSpace = T.SRGBColorSpace;
renderer.toneMapping = T.ACESFilmicToneMapping;
document.body.append(renderer.domElement);

const scene = new T.Scene();
const camera = new T.PerspectiveCamera(30, W / H, .05, 300);
const hemi = new T.HemisphereLight(0xffffff, 0x404040, 1);
scene.add(hemi);
const key = new T.DirectionalLight(0xffffff, 3);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.bias = -.0005;
Object.assign(key.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 60 });
scene.add(key, key.target);
const fill = new T.DirectionalLight(0xffffff, .8);
scene.add(fill);
const rim = new T.DirectionalLight(0xffffff, 1);
scene.add(rim);

const lamps = [0, 1, 2].map(() => {
  const l = new T.PointLight(0xffaa48, 0, 11, 1.4);
  scene.add(l);
  const b = new T.Mesh(
    new T.BoxGeometry(.3, .4, .3),
    new T.MeshBasicMaterial({ color: new T.Color(0xffaa48).multiplyScalar(3) })
  );
  scene.add(b);
  return { l, b };
});

// Simple voxel backdrop: floor and crenellated battlement wall recoloured per realm
const floorMat = new T.MeshStandardMaterial({ roughness: .92 });
const wallMat = new T.MeshStandardMaterial({ roughness: .96 });
const tex = (c, seed) => {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 16;
  const p = cv.getContext('2d');
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const k = .82 + ((x * 73 + y * 151 + seed * 17) % 37) / 37 * .36;
      const col = new T.Color(c).multiplyScalar(k);
      p.fillStyle = `#${col.getHexString()}`;
      p.fillRect(x, y, 1, 1);
    }
  }
  const t = new T.CanvasTexture(cv);
  t.magFilter = T.NearestFilter;
  t.colorSpace = T.SRGBColorSpace;
  return t;
};

const floor = new T.Mesh(new T.BoxGeometry(60, 1, 60), floorMat);
floor.position.y = -.5;
floor.receiveShadow = true;
scene.add(floor);

for (let i = 0; i < 28; i++) {
  for (let k = 0; k < 4; k++) {
    if (k === 3 && i % 2) continue;
    const b = new T.Mesh(new T.BoxGeometry(1, 1, 1), wallMat);
    b.position.set(-14 + i, .5 + k, 4.8);
    b.receiveShadow = b.castShadow = true;
    scene.add(b);
  }
}

const STAGES = {
  legion: {
    bg: 0xd07e4a, fog: [0xc06e3c, 12, 38],
    hemi: [0xffcc98, 0x422a24, 1.3],
    key: [0xffb470, 3.6, [-4, 4, -8]],
    fill: [0xffd8b0, 1.0, [4, 2, -6]],
    rim: [0xff6a30, 1.8, [5, 3, 6]],
    floor: 0x48403c, wall: 0x2c2628, lamps: 8, exposure: 1.15,
  },
  swamp: {
    bg: 0x284b49, fog: [0x2c5250, 9, 32],
    hemi: [0x8ccac4, 0x243628, 1.25],
    key: [0xa6dcd4, 2.1, [4, 6, -7]],
    fill: [0xffc478, 1.2, [-4, 3, -7]],
    rim: [0x60c8b8, 1.5, [-5, 3, 6]],
    floor: 0x4e3c28, wall: 0x485c3e, lamps: 12, exposure: 1.35,
  },
  coast: {
    bg: 0x92ccf0, fog: [0xd4ecfa, 22, 65],
    hemi: [0xe6f4ff, 0xd8c8a0, 1.65],
    key: [0xfff4de, 3.8, [-5, 8, -6]],
    fill: [0xd8f0ff, .9, [5, 3, -5]],
    rim: [0xc8e8ff, 1.2, [5, 4, 6]],
    floor: 0xeadcb8, wall: 0xd8c894, lamps: 0, exposure: 1.02,
  },
  snow: {
    bg: 0x8ea0b6, fog: [0xb0bccb, 11, 36],
    hemi: [0xd8e4f6, 0x909ab0, 1.45],
    key: [0xd8e6ff, 2.5, [4, 7, -7]],
    fill: [0xffd0a0, .9, [-4, 3, -6]],
    rim: [0xffb878, 1.5, [-5, 2, 4]],
    floor: 0xeaf0f6, wall: 0x484e58, lamps: 6, exposure: 1.12,
  },
  plains: {
    bg: 0xa6cae8, fog: [0xc8daea, 24, 72],
    hemi: [0xe6f0ff, 0x8e866c, 1.5],
    key: [0xfff6e2, 3.6, [-6, 9, -5]],
    fill: [0xe4ecff, .8, [5, 4, -6]],
    rim: [0xd8e8ff, 1.0, [5, 4, 6]],
    floor: 0xbcb4a4, wall: 0x9e988c, lamps: 0, exposure: 1.02,
  },
  court: {
    bg: 0xe0c8a8, fog: [0xd8c09e, 20, 62],
    hemi: [0xfff2e2, 0x8e6e52, 1.4],
    key: [0xffecd0, 3.4, [-6, 8, -6]],
    fill: [0xfff4e8, .85, [5, 3, -6]],
    rim: [0xffd8a0, 1.1, [5, 4, 6]],
    floor: 0xdcd4c4, wall: 0xb0aa9e, lamps: 0, exposure: 1.02,
  },
  shadow: {
    bg: 0x1c162c, fog: [0x2a1e44, 12, 38],
    hemi: [0x9ac8ee, 0x1e1830, 1.45],
    key: [0xd0e4ff, 2.8, [-4, 6, -7]],
    fill: [0xb48cf0, 1.35, [4, 2, -6]],
    rim: [0x42e8f8, 2.8, [5, 3, 6]],
    floor: 0x2a303c, wall: 0x1a202c, lamps: 0, exposure: 1.45,
  },
};

function stage(name) {
  const s = STAGES[name];
  scene.background = new T.Color(s.bg);
  scene.fog = new T.Fog(...s.fog);
  hemi.color.set(s.hemi[0]);
  hemi.groundColor.set(s.hemi[1]);
  hemi.intensity = s.hemi[2];
  key.color.set(s.key[0]); key.intensity = s.key[1]; key.position.set(...s.key[2]);
  fill.color.set(s.fill[0]); fill.intensity = s.fill[1]; fill.position.set(...s.fill[2]);
  rim.color.set(s.rim[0]); rim.intensity = s.rim[1]; rim.position.set(...s.rim[2]);
  floorMat.map = tex(s.floor, 1);
  floorMat.map.repeat.set(60, 60);
  floorMat.map.wrapS = floorMat.map.wrapT = T.RepeatWrapping;
  floorMat.needsUpdate = true;
  wallMat.map = tex(s.wall, 2);
  wallMat.needsUpdate = true;
  lamps.forEach(({ l, b }, i) => {
    l.intensity = s.lamps;
    b.visible = s.lamps > 0;
    const p = [[-4.8, 3.3, 3.8], [4.8, 3.3, 3.8], [0, 3.3, 3.8]][i];
    l.position.set(...p);
    b.position.set(p[0], p[1] - .3, p[2]);
  });
  renderer.toneMappingExposure = s.exposure;
}

const EXPR = {
  stern: { browTilt: .8, browY: .2, eyeOpen: 1 },
  proud: { browTilt: -.2, browY: -.3, eyeOpen: .72 },
  cold: { browTilt: .5, eyeOpen: .62 },
  sly: { browTilt: .4, eyeOpen: .65, asym: .8 },
  sad: { browTilt: -.8, eyeOpen: .82 },
  calm: { eyeOpen: 1 },
  menace: { eyeOpen: 1.1 },
};

// Note: poses are carefully tuned so weapons never block faces in portrait/full views!
const P = {
  // Zhou Court (Roman style)
  emperor: [C.emperor, 'court', 'proud', { armR: [.45, .2], elbowR: .45, armL: [.2, -.1], elbowL: .3 }],
  consort: [C.consort, 'court', 'cold', { armR: [.2, .1], elbowR: .4, armL: [.2, -.1], elbowL: .4 }],
  vesper: [C.vesper, 'court', 'sly', { armR: [.8, .15], elbowR: .85, armL: [.2, -.1], elbowL: .3 }],
  bram: [C.bram, 'court', 'stern', { armR: [.6, .2], elbowR: .55, armL: [.4, -.15], elbowL: .5 }],
  praetorian: [() => C.citadelGuard(1, 'spear'), 'court', 'stern', { armR: [.35, .15], elbowR: .35, armL: [.35, -.15], elbowL: .4 }],
  pell: [C.pell, 'court', 'sad', { armR: [.7, .2], elbowR: .55 }],

  // Qin (Redstone Legion)
  ignis: [C.ignis, 'legion', 'stern', { armR: [1.95, .38], elbowR: .25, armL: [.45, -.3], elbowL: .5 }],
  qinCrossbow: [() => C.qinSoldier(0, 'crossbow'), 'legion', 'stern', { armR: [.85, .25], elbowR: .4, armL: [.4, -.2], elbowL: .6 }],
  qinPikeman: [() => C.qinSoldier(1, 'pike'), 'legion', 'stern', { armR: [.35, .18], elbowR: .3 }],

  // Chu (Bog-Benders)
  vira: [C.vira, 'swamp', 'sly', { armR: [1.1, .2], elbowR: .65, armL: [.4, -.25], elbowL: .45 }],
  bogAssassin: [C.bogAssassin, 'swamp', 'stern', { armR: [.85, .35], elbowR: .8, armL: [.85, -.35], elbowL: .8 }],
  bogArcher: [() => C.bogArcher(0), 'swamp', 'stern', { armL: [1.2, .35], elbowL: .15, armR: [.8, -.35], elbowR: 1.1 }],
  bogBoatman: [() => C.bogBoatman(0), 'swamp', 'calm', { armR: [.35, .15], elbowR: .4 }],

  // Qi (Gilded Maritime)
  florin: [C.florin, 'coast', 'proud', { armR: [.7, .25], elbowR: .55, armL: [.2, -.15], elbowL: .3 }],
  qiScholar: [() => C.qiScholar(0), 'coast', 'calm', { armL: [.7, -.15], elbowL: .7 }],
  qiMariner: [() => C.qiMariner(0), 'coast', 'stern', { armR: [.35, .15], elbowR: .4 }],

  // Yan (Frost-Iron Vigil)
  aaron: [C.aaron, 'snow', 'cold', { armL: [.75, -.35], elbowL: .45, armR: [.3, .15], elbowR: .4 }],
  yanSpear: [() => C.yanScout(0), 'snow', 'stern', { armR: [.35, .18], elbowR: .35 }],
  yanCrossbow: [() => C.yanScout(1), 'snow', 'stern', { armR: [.85, .22], elbowR: .4 }],

  // Jin (Iron Alliance & 3 Heirs)
  george: [C.george, 'plains', 'proud', { armR: [.35, .22], elbowR: .3 }],
  tusker: [C.tusker, 'plains', 'stern', { armR: [.55, .25], elbowR: .45, armL: [.2, -.15], elbowL: .3 }],
  jinWarden: [() => C.jinWarden(0), 'plains', 'stern', { armR: [.45, .2], elbowR: .4 }],
  jinZhaoRider: [C.jinZhaoRider, 'plains', 'stern', { armR: [.35, .18], elbowR: .35 }],
  jinHanSmith: [C.jinHanSmith, 'plains', 'calm', { armR: [.55, .2], elbowR: .5, armL: [.55, -.2], elbowL: .5 }],
  piglinBrute: [() => C.piglinBrute(0), 'plains', 'stern', { armR: [.45, .2], elbowR: .45 }],

  // Deep-Dark / Wither Threat
  vexAhl: [C.vexAhl, 'shadow', 'menace', { armR: [.7, .25], elbowR: .45, armL: [.3, -.25], elbowL: .35 }],
  witherCultist: [() => C.witherCultist(0), 'shadow', 'menace', { armR: [.5, .2], elbowR: .4 }],
};

const built = {};
const extras = {};
const get = name => (built[name] ??= (() => { const f = P[name][0](); scene.add(f); return f; })());
const extra = (k, make) => (extras[k] ??= (() => { const f = make(); scene.add(f); return f; })());
const place = (name, x, z, yaw = 0, more = {}, f = get(name)) => {
  const [, , ex, q] = P[name];
  f.visible = true;
  f.poseFn(f, { x, z, yaw, breathe: 1, ...q, ...more });
  f.face.set({ ...EXPR[ex] });
  return f;
};
const placeBeast = (k, kind, x, z, yaw = 0, opts = {}) => {
  const b = extra(k, () => C.beast({ kind, ...opts }));
  b.visible = true;
  b.poseFn(b, { x, z, yaw, breathe: 1 });
  return b;
};

const head = f => {
  f.updateMatrixWorld(true);
  return f.head.getWorldPosition(new T.Vector3()).add(new T.Vector3(0, .3 * f.scale.y, 0));
};

const views = {};
for (const name of Object.keys(P)) {
  views[`${name}-portrait`] = () => {
    stage(P[name][1]);
    const f = place(name, 0, 0, -.35);
    const h = head(f);
    camera.fov = 21;
    camera.position.set(h.x - .82, h.y + .1, h.z - 2.85);
    camera.lookAt(h.x, h.y - .2, h.z);
  };
  views[`${name}-full`] = () => {
    stage(P[name][1]);
    const f = place(name, 0, 0, -.38);
    const h = head(f);
    camera.fov = 30;
    camera.position.set(-1.85, h.y * .52, -5.7);
    camera.lookAt(0, h.y * .48, 0);
  };
}

const shot = (pos, look, fov = 34) => {
  camera.fov = fov;
  camera.position.set(...pos);
  camera.lookAt(...look);
};

// 7 Faction Group Shots
views['group-zhou-court'] = () => {
  stage('court');
  place('emperor', 0, 0, 0);
  place('consort', 1.25, .25, -.18);
  place('vesper', -1.25, .25, .18);
  place('bram', -2.55, .75, .22);
  place('praetorian', 2.55, .75, -.22);
  place('pell', 3.75, 1.25, -.3);
  shot([-.3, 1.35, -8.5], [.2, 1.55, 0], 34);
};

views['group-qin-legion'] = () => {
  stage('legion');
  place('ignis', 0, 0, 0);
  place('qinCrossbow', -1.65, .65, .2);
  place('qinCrossbow', 1.65, .65, -.2, {}, extra('qc2', () => C.qinSoldier(2, 'crossbow')));
  place('qinPikeman', -3.05, 1.25, .25);
  place('qinPikeman', 3.05, 1.25, -.25, {}, extra('qp2', () => C.qinSoldier(3, 'pike')));
  placeBeast('rav1', 'ravager', -3.7, 2.5, .42);
  shot([0, 1.25, -7.6], [0, 1.85, 0], 35);
};

views['group-chu-bogbenders'] = () => {
  stage('swamp');
  place('vira', 0, 0, 0);
  place('bogAssassin', -1.45, .45, .25);
  place('bogArcher', 1.45, .5, -.3);
  place('bogArcher', 2.75, 1.05, -.35, {}, extra('ba2', () => C.bogArcher(1)));
  place('bogBoatman', -2.85, 1.15, .3);
  placeBeast('frog1', 'frog', -3.35, -.75, .7);
  placeBeast('frog2', 'frog', 3.35, -.75, -.7);
  shot([0, 1.35, -8.2], [0, 1.5, 0], 36);
};

views['group-qi-maritime'] = () => {
  stage('coast');
  place('florin', 0, 0, 0);
  place('qiScholar', -1.4, .4, .22);
  place('qiScholar', 1.4, .4, -.22, {}, extra('qs2', () => C.qiScholar(1)));
  place('qiMariner', -2.9, 1.1, .32);
  place('qiMariner', 2.9, 1.1, -.32, {}, extra('qm2', () => C.qiMariner(2)));
  shot([0, 1.35, -7.8], [0, 1.5, 0], 34);
};

views['group-yan-vigil'] = () => {
  stage('snow');
  place('aaron', -.2, 0, .05);
  place('yanSpear', -1.6, .65, .25);
  place('yanCrossbow', 1.35, .55, -.25);
  place('yanSpear', 2.7, 1.2, -.3, {}, extra('ys2', () => C.yanScout(2)));
  placeBeast('wolf1', 'wolf', -2.9, -.2, .35);
  shot([-.2, 1.3, -7.2], [0, 1.5, 0], 35);
};

views['group-jin-alliance'] = () => {
  stage('plains');
  place('george', -.85, 0, .1);
  place('tusker', 1.0, .15, -.1);
  place('jinWarden', -2.4, .75, .25);
  place('jinZhaoRider', -3.7, 1.35, .3);
  place('jinHanSmith', 2.75, .8, -.25);
  place('piglinBrute', 3.9, 1.4, -.3);
  shot([0, 1.4, -8.5], [.1, 1.65, 0], 35);
};

views['group-shadow-threat'] = () => {
  stage('shadow');
  place('vexAhl', 0, 0, 0);
  place('witherCultist', -1.75, .75, .25);
  place('witherCultist', 1.75, .75, -.25, {}, extra('wc2', () => C.witherCultist(1)));
  shot([0, 1.5, -7.6], [0, 1.9, 0], 36);
};

window.sheet = {
  views: Object.keys(views),
  shoot(view) {
    for (const f of [...Object.values(built), ...Object.values(extras)]) f.visible = false;
    views[view]();
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
    return renderer.domElement.toDataURL('image/png');
  },
  ready: true,
};
