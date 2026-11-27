// Flicker you can see, measured in pixels (film/guides/CHARACTER.md, "Layers that do not flicker"). layerConflicts in
// outfitLayers.js finds flush faces from geometry and trusts the depth steps to separate them; whether the steps hold
// is decided by the depth buffer, at the angle the face is seen. This probe draws every mesh of the figures in a flat
// colour of its own (an id pass, with the same depth steps the film uses), then draws the same frame again with the
// figures and the camera moved together by a few millimetres. In exact arithmetic the two pictures are the same; the
// only pixels that change hands are those where two surfaces tie in the depth buffer and float rounding picks the
// winner: z-fighting, the flicker the eye sees as the body or the camera moves. Edges stay put (the view does not
// change), so a handful of pixels is noise and a pair with dozens is a flickering layer.
import * as T from 'three';
import { partName } from '../outfitLayers.js';

const LAYER = 29;
/** A mesh's name in a report: its figure, the bone it rides, the costume it belongs to, and its box size in cm. */
export function pieceName(m) {
  let fig = m; while (fig.parent && !(fig.spec || fig.poseFn)) fig = fig.parent;
  const bones = new Map(); for (const [k, o] of Object.entries(fig)) if (o?.isObject3D && o !== fig && !bones.has(o)) bones.set(o, k);
  let bone = null, outfit = null; for (let o = m.parent; o && o !== fig; o = o.parent) { if (!outfit && o.userData?.outfit) outfit = o.userData.outfit; if (!bone && bones.has(o)) bone = bones.get(o); }
  const p = m.geometry?.parameters, size = p?.width !== undefined ? ` ${Math.round(p.width * 100)}x${Math.round(p.height * 100)}x${Math.round(p.depth * 100)}` : '';
  return `${fig.name || partName(m)}.${bone ?? 'root'}${outfit ? '.' + outfit : ''}${m.isSkinnedMesh ? '.skin' : ''}${size}`;
}
const SHIFTS = [[.0131, .0071, -.0113], [-.0097, .0123, .0089], [.0217, -.0059, .0167], [-.0183, -.0141, -.0071]];

/**
 * createFlickerProbe({ renderer }) → probe(figures, cameras, opts): for each camera (a T.Camera, posed), the pairs of
 * meshes whose pixels change hands when the view is moved rigidly: [{ view, a, b, pixels }], most first.
 * opts: { size: [w, h], minPixels } . orbitViews(figure, opts) gives close cameras round a figure at grazing angles.
 */
export function createFlickerProbe({ renderer }) {
  let rt = null, buf = null;
  function target(w, h) {
    if (!rt || rt.width !== w || rt.height !== h) { rt?.dispose(); rt = new T.WebGLRenderTarget(w, h, { depthBuffer: true }); buf = new Uint8Array(w * h * 4); }
    return rt;
  }
  const shown = o => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
  function idPass(scene, camera, w, h) {
    const t = target(w, h), saved = { bg: scene.background, fog: scene.fog, mask: camera.layers.mask, rt: renderer.getRenderTarget(), clear: renderer.getClearColor(new T.Color()), alpha: renderer.getClearAlpha(), auto: renderer.autoClear };
    scene.background = null; scene.fog = null; camera.layers.set(LAYER);
    renderer.setRenderTarget(t); renderer.setClearColor(0x000000, 0); renderer.autoClear = true; renderer.clear(true, true, true);
    renderer.render(scene, camera);
    renderer.readRenderTargetPixels(t, 0, 0, w, h, buf);
    renderer.setRenderTarget(saved.rt); renderer.setClearColor(saved.clear, saved.alpha); renderer.autoClear = saved.auto;
    scene.background = saved.bg; scene.fog = saved.fog; camera.layers.mask = saved.mask;
    const ids = new Uint32Array(w * h); for (let i = 0; i < w * h; i++) ids[i] = buf[i * 4 + 2] === 0x80 ? buf[i * 4] | (buf[i * 4 + 1] << 8) : 0;
    return ids;
  }
  return function probe(figures, cameras, { size = [640, 360], minPixels = 10, scene } = {}) {
    const [w, h] = size, meshes = [], saved = [];
    for (const f of figures) {
      f.updateMatrixWorld(true);
      f.traverse(o => { if ((o.isMesh || o.isSkinnedMesh) && !o.isInstancedMesh && shown(o) && o.geometry) meshes.push(o); });
    }
    meshes.forEach((m, i) => {
      const id = i + 1, mat = new T.MeshBasicMaterial({ fog: false, toneMapped: false, side: Array.isArray(m.material) ? m.material[0].side : m.material.side });
      mat.color.setRGB((id & 255) / 255, ((id >> 8) & 255) / 255, 0x80 / 255, T.LinearSRGBColorSpace);
      saved.push([m, m.material, m.layers.mask]); m.material = mat; m.layers.enable(LAYER);
    });
    const root = scene ?? figures[0]?.parent;
    let sceneRoot = root; while (sceneRoot?.parent) sceneRoot = sceneRoot.parent;
    const found = new Map();
    try {
      cameras.forEach((cam, v) => {
        cam.updateMatrixWorld(true);
        const base = idPass(sceneRoot, cam, w, h), counts = new Map();
        for (const d of SHIFTS) {
          for (const f of figures) { f.position.x += d[0]; f.position.y += d[1]; f.position.z += d[2]; f.updateMatrixWorld(true); }
          cam.position.x += d[0]; cam.position.y += d[1]; cam.position.z += d[2]; cam.updateMatrixWorld(true);
          const moved = idPass(sceneRoot, cam, w, h);
          for (const f of figures) { f.position.x -= d[0]; f.position.y -= d[1]; f.position.z -= d[2]; f.updateMatrixWorld(true); }
          cam.position.x -= d[0]; cam.position.y -= d[1]; cam.position.z -= d[2]; cam.updateMatrixWorld(true);
          for (let i = 0; i < base.length; i++) {
            const a = base[i], b = moved[i]; if (a === b || !a || !b) continue;
            const key = a < b ? a * 65536 + b : b * 65536 + a; counts.set(key, (counts.get(key) ?? 0) + 1);
          }
        }
        for (const [key, n] of counts) {
          if (n < minPixels) continue;
          const a = meshes[Math.floor(key / 65536) - 1], b = meshes[(key % 65536) - 1];
          const k = `${pieceName(a)}|${pieceName(b)}`, prev = found.get(k);
          if (!prev || prev.pixels < n) found.set(k, { view: cam.name || `view ${v}`, a: pieceName(a), b: pieceName(b), pixels: n, views: (prev?.views ?? 0) + 1 });
          else prev.views++;
        }
      });
    } finally {
      for (const [m, mat, mask] of saved) { m.material.dispose(); m.material = mat; m.layers.mask = mask; }
    }
    return [...found.values()].sort((p, q) => q.pixels - p.pixels);
  };
}

/** Close cameras round a figure: azimuths every 30 degrees, low and high, near and far, aimed at the head and chest. */
export function orbitViews(figure, { camera, distances = [1.3, 2.6], heights = [.15, .55], aims = ['head', 'chest'] } = {}) {
  figure.updateMatrixWorld(true);
  const views = [];
  for (const aim of aims) {
    const p = (figure[aim] ?? figure).getWorldPosition(new T.Vector3());
    if (aim === 'head') p.y += .25 * (figure.baseScale ?? 1);
    for (const d of distances) for (const hgt of heights) for (let a = 0; a < 12; a++) {
      const c = new T.PerspectiveCamera(34, 16 / 9, camera?.near ?? .1, camera?.far ?? 1000), ang = a * Math.PI / 6;
      c.position.set(p.x + Math.sin(ang) * d, p.y + hgt * d, p.z + Math.cos(ang) * d); c.lookAt(p); c.name = `${aim} ${d} m, ${a * 30} deg, up ${hgt}`;
      views.push(c);
    }
  }
  return views;
}
