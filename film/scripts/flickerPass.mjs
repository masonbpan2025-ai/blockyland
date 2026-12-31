// FLICKER: two surfaces of different meshes in one plane in a film's picture, which the depth buffer cannot order, so they
// fight from frame to frame (the user on Broken Blocks episode 2, clip 2, 2026-12-09: "the floor ... has really bad
// flicker ... make it a general fix so that there won't be such flickering issue again in future"; there the game land of
// one place lay at y 4.000 over another place's villa floor, cineGameLand.js).
//
// measureFlicker runs IN THE PAGE (page.evaluate(measureFlicker)), on the frame the page last posed: two more renders with
// the page's own renderer and camera, every mesh drawn by a pass that writes its id and its depth (its own side, polygon
// offset and cut-out kept), the first of the nearest surface, the second of the nearest surface of any OTHER mesh. Where
// the two lie within two steps of a 24-bit depth buffer (two faces in one plane, or a plane just under a floor far off) on
// a patch (a pixel with two of its four neighbours alike, not the line where a wall meets a floor), the pixel fights.
// -> { px, of, seen, top: [{ a, b, px }] } (the fighting pixels, the picture's, those with any surface, the three pairs of meshes with most), or
//    { skipped } when the page exposes no pilot.THREE (claudeDirector.js) or no renderer and scene (pilot.debug.stage).
// With overlay, the pixels are laid in magenta over the page's canvas (#scout-flicker) for a screenshot; any earlier
// overlay is removed first. Used by film/scripts/scout-shots.mjs (its FLICKER finding).
export function measureFlicker({ overlay = true, debug = false } = {}) {
  const P = window.pilot, st = P.debug?.stage ?? P.stage ?? {}, cam = P.camera ?? st.camera, T = P.THREE, R = st.renderer ?? P.renderer, scene = st.scene ?? P.scene;
  document.querySelector('#scout-flicker')?.remove();
  if (!T || !R || !scene) return { skipped: !T ? 'the page exposes no pilot.THREE' : 'the page exposes no renderer or scene (pilot.renderer, pilot.scene)' };
  const size = R.getDrawingBufferSize(new T.Vector2()), w = Math.min(960, size.x), h = Math.max(1, Math.round(w * size.y / size.x));
  const mk = () => new T.WebGLRenderTarget(w, h, { type: T.FloatType, format: T.RGBAFormat, depthBuffer: true, minFilter: T.NearestFilter, magFilter: T.NearestFilter });
  const vert = `#include <common>
  #include <morphtarget_pars_vertex>
  #include <skinning_pars_vertex>
  #include <batching_pars_vertex>
  varying vec2 vUv;
  void main() {
  vUv = uv;
  #include <batching_vertex>
  #include <skinbase_vertex>
  #include <begin_vertex>
  #include <morphtarget_vertex>
  #include <skinning_vertex>
  #include <project_vertex>
  }`;
  const frag = peel => `uniform float objId, useMap, alphaTest; uniform vec3 tint; uniform sampler2D map; ${peel ? 'uniform sampler2D front; uniform vec2 res;' : ''}
  varying vec2 vUv;
  void main() {
  vec4 tex = useMap > .5 ? texture2D(map, vUv) : vec4(1.);
  if (useMap > .5 && alphaTest > 0. && tex.a < alphaTest) discard;
  vec3 c = floor(clamp(tex.rgb * tint, 0., 1.) * 255. + .5);
  ${peel ? 'if (abs(texture2D(front, gl_FragCoord.xy / res).r - objId) < .5) discard;' : ''}
  gl_FragColor = vec4(objId, gl_FragCoord.z, c.r * 65536. + c.g * 256. + c.b, 1.);
  }`;
  const A = mk(), B = mk(), uni = () => ({ objId: { value: 0 }, useMap: { value: 0 }, alphaTest: { value: 0 }, map: { value: null }, tint: { value: new T.Color(1, 1, 1) } });
  const m1 = new T.ShaderMaterial({ vertexShader: vert, fragmentShader: frag(false), uniforms: uni(), toneMapped: false });
  const m2 = new T.ShaderMaterial({ vertexShader: vert, fragmentShader: frag(true), uniforms: { ...uni(), front: { value: A.texture }, res: { value: new T.Vector2(w, h) } }, toneMapped: false });
  // Two surfaces drawn with DIFFERENT depth offsets are ordered on purpose, the same way every frame, and do not fight:
  // a figure's flush clothing layers (outfitLayers.js setDepthStep: userData.depthStep, applied per draw by the mesh's own
  // onBeforeRender, which these passes replace), a compacted figure's depth steps (cineCompact.js), a decal's polygon
  // offset. Both passes draw the true geometry (no offset); a pair whose offsets differ is not counted. (Found on episode
  // 1's sweep, 2026-12-09: without this, every layered tunic and trouser leg was 'flicker'.)
  const ids = [null], hidden = [], hooks = [], offs = [null];
  const offsetOf = o => { const m0 = Array.isArray(o.material) ? o.material[0] : o.material; return `${m0?.polygonOffset ? `${m0.polygonOffsetFactor}|${m0.polygonOffsetUnits}` : '0|0'}|${o.userData?.depthStep || 0}`; };
  scene.traverse(o => {
    if (!o.visible) return;
    if (o.isPoints || o.isLine || o.isSprite) { o.visible = false; hidden.push(o); return; }
    if (!o.isMesh) return;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    if (mats.every(m => !m || m.visible === false || m.colorWrite === false || m.depthTest === false)) { o.visible = false; hidden.push(o); return; }
    const id = ids.push(o) - 1; offs.push(offsetOf(o));
    hooks.push([o, o.onBeforeRender]);
    o.onBeforeRender = (r, s, c, g, m, group) => {
      const src = Array.isArray(o.material) ? o.material[group?.materialIndex ?? 0] : o.material, u = m.uniforms;
      u.objId.value = id; u.map.value = src?.map ?? null; u.useMap.value = src?.map ? 1 : 0; u.alphaTest.value = src?.alphaTest ?? 0; u.tint.value.copy(src?.color ?? new T.Color(1, 1, 1));
      m.side = src?.side ?? T.FrontSide; m.polygonOffset = false;
      m.uniformsNeedUpdate = true;
    };
  });
  const keep = { target: R.getRenderTarget(), color: R.getClearColor(new T.Color()), alpha: R.getClearAlpha(), autoClear: R.autoClear, bg: scene.background, over: scene.overrideMaterial };
  const a = new Float32Array(w * h * 4), b = new Float32Array(w * h * 4);
  try {
    scene.background = null; R.autoClear = false; R.setClearColor(0x000000, 0);
    for (const [rt, mat, buf] of [[A, m1, a], [B, m2, b]]) { scene.overrideMaterial = mat; R.setRenderTarget(rt); R.clear(true, true, true); R.render(scene, cam); R.readRenderTargetPixels(rt, 0, 0, w, h, buf); }
  } finally {
    scene.overrideMaterial = keep.over; scene.background = keep.bg; R.setRenderTarget(keep.target); R.setClearColor(keep.color, keep.alpha); R.autoClear = keep.autoClear;
    for (const [o, f] of hooks) o.onBeforeRender = f;
    for (const o of hidden) o.visible = true;
    A.dispose(); B.dispose(); m1.dispose(); m2.dispose();
  }
  // A fight between two surfaces of the same colour there cannot be seen (a soldier's flush pieces cut from one atlas, a
  // floor drawn twice): each pass also keeps its surface's unlit colour (the texture times the material's colour, as 8-bit
  // RGB packed in one float), and a pixel counts only when the two differ by more than 16 of 255 in some channel.
  // (Episode 1's sweep, 2026-12-10: the court crowd's twin instanced pieces were 1.2% of a frame, invisible.)
  const differ = (p, q) => { for (const sh of [65536, 256, 1]) if (Math.abs(Math.floor(p / sh) % 256 - Math.floor(q / sh) % 256) > 16) return true; return false; };
  // where the picture is on the page: the renderer's own canvas, or (the Theater draws offscreen and copies each frame
  // to a canvas of its own: the renderer's canvas then has no size) the largest canvas shown
  const shownRect = () => { const own = R.domElement.getBoundingClientRect(); if (own.width > 0 && own.height > 0) return own;
    return [...document.querySelectorAll('canvas')].map(c => c.getBoundingClientRect()).sort((x, y) => y.width * y.height - x.width * x.height)[0] ?? own; };
  const EPS = 2 / 16777216, flag = new Uint8Array(w * h);
  let seen = 0; // (pixels with any surface: a pass that drew nothing would say 0 fighting pixels, so it is said)
  for (let i = 0; i < w * h; i++) { const ia = a[i * 4], ib = b[i * 4]; if (ia > 0) seen++; if (ia > 0 && ib > 0 && ib !== ia && b[i * 4 + 1] - a[i * 4 + 1] < EPS && offs[ia] === offs[ib] && differ(a[i * 4 + 2], b[i * 4 + 2])) flag[i] = 1; }
  let count = 0; const pairs = new Map(), keepPx = new Uint8Array(w * h);
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x; if (!flag[i] || flag[i - 1] + flag[i + 1] + flag[i - w] + flag[i + w] < 2) continue;   // (a patch, not a corner's line)
    keepPx[i] = 1; count++; const k = Math.min(a[i * 4], b[i * 4]) + '|' + Math.max(a[i * 4], b[i * 4]); pairs.set(k, (pairs.get(k) ?? 0) + 1);
  }
    // a mesh is named by itself and its nearest named ancestors (a figure's unnamed piece: 'aaron / torso / Mesh')
  const nameOf = id => { const o = ids[id]; if (!o) return '?'; const path = [o.name || o.type];
    for (let x = o.parent; x && x !== scene && path.length < 3; x = x.parent) if (x.name) path.unshift(x.name);
    if (path.length === 1) { // (no named ancestor: where it is, its size and colour, so it can be found)
      const bb = new T.Box3().setFromObject(o), c = bb.getCenter(new T.Vector3()), d = bb.getSize(new T.Vector3()), m0 = Array.isArray(o.material) ? o.material[0] : o.material;
      path[0] += ` at ${c.x.toFixed(2)}, ${c.y.toFixed(2)}, ${c.z.toFixed(2)}, ${d.x.toFixed(2)} x ${d.y.toFixed(2)} x ${d.z.toFixed(2)}${m0?.color ? ', #' + m0.color.getHexString() : ''}${m0?.map ? ', textured' : ''}${o.parent && o.parent !== scene ? ', in a ' + o.parent.type : ''}`; }
    return path.join(' / '); };
  const top = [...pairs].sort((x, y) => y[1] - x[1]).slice(0, 3).map(([k, n]) => { const [i, j] = k.split('|').map(Number); return { a: nameOf(i), b: nameOf(j), px: n, instanced: !!(ids[i]?.isInstancedMesh && ids[j]?.isInstancedMesh) }; });
  if (count && overlay) { // the pixels in magenta over the picture, for the frame's screenshot
    const cv = document.createElement('canvas'); cv.id = 'scout-flicker'; cv.width = w; cv.height = h; const g = cv.getContext('2d'), img = g.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (keepPx[y * w + x]) { const o = ((h - 1 - y) * w + x) * 4; img.data[o] = 255; img.data[o + 1] = 0; img.data[o + 2] = 255; img.data[o + 3] = 200; }
    g.putImageData(img, 0, 0); const rc = shownRect();
    Object.assign(cv.style, { position: 'fixed', left: rc.left + 'px', top: rc.top + 'px', width: rc.width + 'px', height: rc.height + 'px', zIndex: 99998, pointerEvents: 'none' });
    document.body.append(cv);
  }
  let depth = null;
  if (debug) { // the first pass's depth as a picture (near light, far dark), to hold beside the frame
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'), img = g.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, z = a[i * 4 + 1], v = a[i * 4] > 0 ? Math.round(255 * Math.pow(1 - z, .25)) : 0, o = ((h - 1 - y) * w + x) * 4; img.data[o] = img.data[o + 1] = img.data[o + 2] = v; img.data[o + 3] = 255; if (keepPx[i]) { img.data[o] = 255; img.data[o + 1] = 0; img.data[o + 2] = 255; } }
    g.putImageData(img, 0, 0); depth = { png: cv.toDataURL('image/png').split(',')[1], buffer: [size.x, size.y], rect: (({ left, top, width, height }) => ({ left, top, width, height }))(shownRect()), aspect: cam.aspect, fov: cam.fov };
  }
  // The nearest surface's depth at every pixel, left on the page for the scout's next pass on the same frame (heldPass.mjs:
  // a held thing counts only where some of it is in sight). 1 where nothing was drawn.
  const zbuf = new Float32Array(w * h); for (let i = 0; i < w * h; i++) zbuf[i] = a[i * 4] > 0 ? a[i * 4 + 1] : 1;
  window.__scoutDepth = { w, h, z: zbuf };
  return { px: count, of: w * h, seen, top, ...(depth ? { depth } : {}) };
}
