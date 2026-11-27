// Something right in front of the lens (CAMERA_SHOTS.md, SCENE_CONSISTENCY.md): a helmet, a shield, a post, a chimney
// or a back filling half the frame. Episode 2's first critic round found it in a dozen shots (R1-11, R1-30), and no
// check saw it: check-film-crowdcam.mjs knows only the armies. This draws the frame with the far plane pulled in to
// `near` metres, so only what stands that close to the lens is drawn, and measures how much of the frame's middle band
// it covers (the ground right under a low camera lies in the bottom rows, which are left out).
import * as T from 'three';

let rt = null, buf = null, depthMat = null;

/** Share of the frame's middle band (rows 15-85%) covered by anything within `near` metres of the camera. */
export function nearCover({ renderer, scene, camera }, { near = 1.4, size = [320, 180] } = {}) {
  const [w, h] = size;
  if (!rt || rt.width !== w || rt.height !== h) { rt?.dispose(); rt = new T.WebGLRenderTarget(w, h); buf = new Uint8Array(w * h * 4); }
  depthMat ??= new T.MeshBasicMaterial({ color: 0xffffff, fog: false });
  const cam = camera.clone(); cam.near = Math.min(.05, near / 4); cam.far = near; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
  const saved = { bg: scene.background, fog: scene.fog, over: scene.overrideMaterial, rt: renderer.getRenderTarget(), clear: renderer.getClearColor(new T.Color()), alpha: renderer.getClearAlpha() };
  scene.background = null; scene.fog = null; scene.overrideMaterial = depthMat;
  try {
    renderer.setRenderTarget(rt); renderer.setClearColor(0x000000, 0); renderer.clear(true, true, true);
    renderer.render(scene, cam);
    renderer.readRenderTargetPixels(rt, 0, 0, w, h, buf);
  } finally {
    renderer.setRenderTarget(saved.rt); renderer.setClearColor(saved.clear, saved.alpha);
    scene.background = saved.bg; scene.fog = saved.fog; scene.overrideMaterial = saved.over;
  }
  let hit = 0, all = 0;
  for (let y = Math.floor(h * .15); y < Math.floor(h * .85); y++) for (let x = 0; x < w; x++) { all++; if (buf[(y * w + x) * 4] > 8) hit++; }
  return hit / all;
}
