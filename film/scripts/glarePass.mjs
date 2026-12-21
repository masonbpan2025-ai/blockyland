// GLARE: a large part of a film's picture blown out or washed to near-white that is not a lit sky or a declared light seen
// directly (the user on Broken Blocks episode 1, clip 8, 2026-12-11: "the glare at the beginning of clip 8 is overly strong":
// a lamp of intensity 29 hung 0.72 m over a quartz ledge, and the bloom of the Cinema picture spread the ledge's white over
// the left third of the frame). Used by film/scripts/scout-shots.mjs (its GLARE finding).
//
// The glare is a fault of the picture a viewer sees, which has the bloom, so it is measured on the Cinema quality's frame
// (Fast has no bloom): the scout draws every shot's frame once more in Cinema before its own pass.
//
// measureGlare runs IN THE PAGE (page.evaluate(measureGlare, { ablate })), on the frame the page last drew in Cinema quality: the
// canvas read down to 320 px wide; a pixel is WASHED when its luma is 232 or more (of 255) and its 3 x 3 neighbourhood
// differs by less than 14 in luma (a flat white: a glare or a blown wall has no texture left, a lit snow field, a sky or a
// lamp's own core has an edge in it or is small). -> { share (of the picture, 0-1), box [x0, y0, x1, y1] (0-1), mean (the
// frame's mean luma), white (the share of pixels of 232 or more, smooth or not) }.
// With ablate, and a share over the limit, it draws the frame again with each light off and the bloom off, one at a time, and
// names the likeliest source: the one whose removal takes most of the washed pixels away (the lamp, its place and intensity;
// or "the bloom"), then puts everything back. -> { source, why, per: [{ what, share }] }.
// THE RULE (the user, 2026-12-11, twice: clip 8's glare, then "a declared beacon does not excuse a washed face"): a frame is a GLARE finding when
//  (a) a cast member's face (the middle 60% of the head box's rectangle in view, 60 px or more at 320 wide) is washed: its mean luma 220 or more, or 205 or more with the face flat (the luma's standard deviation under 30: no eye, mouth or shade left to read), the face as the camera sees it (a head behind a pillar is not in view), or the head box's whole rectangle is half or more at luma 235 (a dark face, an End-Walker's, inside a white bloom ball), or the bloom lifts its mean luma by 120 or more to 120 or more (lit faces near a torch lift 75-100: clean) (the same ball, smaller than the head),
//      whatever the source (a lamp, the bloom of a beacon or a fire, the exposure); or
//  (b) more than GLARE_LIMIT (0.14) of the picture is washed (flat near-white), whatever the source. A beacon's beam may be bright at its core;
//      its bloom and halo must not wash the frame. (Open sky with nothing in front would be exempt: no shot of the episode needed it.)
// Calibration on episode 1 (Cinema, start/mid/end of every shot of 22 clips): the washed share is under 0.12 everywhere except the findings; clip 8's
// slump 0.27-0.34 and points 0.55, clip 15's pillar 0.40-0.52 and light 0.36, clip 18's pell 0.33-0.37, selene 0.16-0.21 and passes 0.18-0.21, clip 19's
// dawn 0.22 and ignis 0.15, clip 13's pellLights 0.149 and clip 5's greatBeacon 0.17; faces: clean heads 40-190 mean luma with sd 35-66; washed: Pell 193-244 sd 12-20, Selene 227-242 sd 11-14, the End-Walkers 255 sd 0, clip 9's Pell and the herald 219-228 sd 20-28; a pale skin in firelight passes (clip 8's Vesper 208 sd 35, clip 15's rank soldiers 197 sd 25, clip 20's Ilian 196 sd 27).
export const GLARE_LIMIT = 0.14, FACE_MEAN = 220, FACE_FLAT_MEAN = 205, FACE_FLAT_SD = 30, FACE_HALO = 0.5;

export function measureGlare({ ablate = false, limit = 0.14, t = null } = {}) {
  const P = window.pilot, th = P.theater, st = P.debug?.stage ?? P.stage ?? {}, scene = st.scene ?? P.scene;
  const canvas = () => document.querySelector('canvas');
  const read = () => {
    const c = canvas(), W = 320, H = Math.max(1, Math.round(W * c.height / c.width)), o = document.createElement('canvas'); o.width = W; o.height = H;
    const g = o.getContext('2d', { willReadFrequently: true }); g.drawImage(c, 0, 0, W, H);
    const d = g.getImageData(0, 0, W, H).data, L = new Float32Array(W * H);
    let sum = 0, white = 0;
    for (let i = 0; i < W * H; i++) { const v = .2126 * d[i * 4] + .7152 * d[i * 4 + 1] + .0722 * d[i * 4 + 2]; L[i] = v; sum += v; if (v >= 232) white++; }
    let n = 0, x0 = W, y0 = H, x1 = -1, y1 = -1;
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      const i = y * W + x; if (L[i] < 232) continue;
      let lo = 255, hi = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const v = L[i + dy * W + dx]; if (v < lo) lo = v; if (v > hi) hi = v; }
      if (hi - lo < 14) { n++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    }
    // the faces: each cast member's head box in view (project its 8 corners), its pixels' mean luma and the share of 225 or more
    const faces = [], cam = P.camera ?? st.camera, T = P.THREE;
    if (cam && T) { cam.updateMatrixWorld(); const shown = ob => { for (let x = ob; x; x = x.parent) if (x.visible === false) return false; return true; };
      for (const a of (Array.isArray(P.cast) ? P.cast : Object.values(P.cast ?? {})).filter(x => x?.isObject3D)) { if (!a.head || !shown(a)) continue; a.updateMatrixWorld(true);
        const sz = a.spec?.head?.size ?? [.5, .5, .5]; let X0 = 9, Y0 = 9, X1 = -9, Y1 = -9, behind = false;
        for (const sx of [-1, 1]) for (const sy of [0, 1]) for (const sz2 of [-1, 1]) { const v = a.head.localToWorld(new T.Vector3(sx * sz[0] / 2, sy * sz[1], sz2 * sz[2] / 2)).project(cam); if (v.z > 1) behind = true; X0 = Math.min(X0, v.x); X1 = Math.max(X1, v.x); Y0 = Math.min(Y0, v.y); Y1 = Math.max(Y1, v.y); }
        if (behind || X1 < -1 || X0 > 1 || Y1 < -1 || Y0 > 1) continue;
        const cx = (X0 + X1) / 2, cy = (Y0 + Y1) / 2, hx = (X1 - X0) * .3, hy = (Y1 - Y0) * .3; // (the middle 60% of the head box's rectangle: its corners' rectangle holds the background round a turned head)
        const x0f = Math.max(0, Math.floor((cx - hx + 1) / 2 * W)), x1f = Math.min(W - 1, Math.ceil((cx + hx + 1) / 2 * W)), y0f = Math.max(0, Math.floor((1 - (cy + hy)) / 2 * H)), y1f = Math.min(H - 1, Math.ceil((1 - (cy - hy)) / 2 * H)), cnt = (x1f - x0f + 1) * (y1f - y0f + 1);
        // (a head behind a pillar or a wall is not a face in view: the first solid thing on the ray from the camera to the head's middle must be the figure's own, or lie beyond it)
        { const hc = a.head.localToWorld(new T.Vector3(0, sz[1] / 2, 0)), cp = cam.getWorldPosition(new T.Vector3()), dist = cp.distanceTo(hc), rc = new T.Raycaster(cp, hc.clone().sub(cp).normalize(), 0, dist);
          let hits = []; try { hits = rc.intersectObjects((st.scene ?? scene).children, true); } catch (e) { hits = []; } // (a mesh without its matrix throws in its raycast: then the head counts as in view)
          const hit = hits.find(h => { const m = Array.isArray(h.object.material) ? h.object.material[0] : h.object.material; return h.object.visible && h.object.isMesh && m && m.blending !== T.AdditiveBlending && !(m.transparent && m.opacity < .9); });
          if (hit && hit.distance < dist - Math.max(...sz) * .6) { let own = false; for (let x = hit.object; x; x = x.parent) if (x === a) own = true; if (!own) continue; } }
        if (cnt < 60) continue; let sm = 0, br = 0, sq = 0; for (let y = y0f; y <= y1f; y++) for (let x = x0f; x <= x1f; x++) { const v = L[y * W + x]; sm += v; sq += v * v; if (v >= 225) br++; }
        let hn = 0, hc2 = 0; { const ax0 = Math.max(0, Math.floor((X0 + 1) / 2 * W)), ax1 = Math.min(W - 1, Math.ceil((X1 + 1) / 2 * W)), ay0 = Math.max(0, Math.floor((1 - Y1) / 2 * H)), ay1 = Math.min(H - 1, Math.ceil((1 - Y0) / 2 * H)); for (let y = ay0; y <= ay1; y++) for (let x = ax0; x <= ax1; x++) { hc2++; if (L[y * W + x] >= 235) hn++; } } // (the whole head box's rectangle: a dark face inside a white bloom ball keeps a low mean, and the ball is what hides it)
        faces.push({ who: a.name, halo: +(hc2 ? hn / hc2 : 0).toFixed(2), mean: +(sm / cnt).toFixed(0), bright: +(br / cnt).toFixed(2), sd: +Math.sqrt(Math.max(0, sq / cnt - (sm / cnt) ** 2)).toFixed(0), px: cnt }); } }
    return { faces, share: +(n / (W * H)).toFixed(4), white: +(white / (W * H)).toFixed(4), mean: +(sum / (W * H)).toFixed(1), box: n ? [x0 / W, y0 / H, (x1 + 1) / W, (y1 + 1) / H].map(v => +v.toFixed(2)) : null };
  };
  const out = read();
  // the bloom's lift of each bright face: its mean luma with the bloom and without (a dark face, an End-Walker's, inside a glow reads a low mean and still cannot be seen)
  { const cb = st.cineRenderer; if (cb?.bloom && cb.bloom.strength > 0 && out.faces.some(f => f.mean >= 100)) { const sv = cb.bloom.strength; cb.bloom.strength = 0; th.renderFrame(t ?? th.getMetrics().position); const off = read().faces; cb.bloom.strength = sv; th.renderFrame(t ?? th.getMetrics().position);
      for (const f of out.faces) { const g = off.find(q => q.who === f.who); f.lift = g ? f.mean - g.mean : 0; } } }
  out.washedFaces = out.faces.filter(f => f.mean >= 220 || (f.mean >= 205 && f.sd < 30) || f.halo >= .5 || (f.lift >= 120 && f.mean >= 120)).map(f => f.who);
  if (!ablate || (out.share <= limit && !out.washedFaces.length)) return out;
  // ---- the likeliest source: draw the frame again with one thing off at a time
  const redraw = () => { th.renderFrame(t ?? th.getMetrics().position); };
  const per = [], lights = []; scene.traverse(o => { if (o.isLight && o.visible && o.intensity > 0) lights.push(o); });
  const c = st.cineRenderer;
  if (c?.bloom && c.bloom.strength > 0) { const s = c.bloom.strength; c.bloom.strength = 0; redraw(); per.push({ what: 'the bloom', share: read().share }); c.bloom.strength = s; }
  for (const l of lights) {
    const v = l.intensity; l.intensity = 0; redraw();
    const at = l.position ? l.position.toArray().map(x => +x.toFixed(1)).join(', ') : '';
    per.push({ what: `${l.type} intensity ${+v.toFixed(2)}${at && l.type !== 'DirectionalLight' && l.type !== 'HemisphereLight' ? ` at ${at}` : ''}`, share: read().share });
    l.intensity = v;
  }
  redraw();
  per.sort((a, b) => a.share - b.share);
  const best = per[0];
  const cut = best ? 1 - best.share / out.share : 0;
  // light: taking one light away clears 40% or more; bloom: the bloom does; unlit: nothing the scene lights or blooms changes it (the sky, a
  // flame or a beam seen directly); mixed: something does a little (several lights together, the exposure)
  const kind = cut >= .4 ? (best.what === 'the bloom' ? 'bloom' : 'light') : cut < .1 ? 'unlit' : 'mixed';
  const why = kind === 'light' || kind === 'bloom' ? best.what : kind === 'unlit' ? 'nothing lit or bloomed: the sky or a light seen directly' : 'no one light or the bloom alone (the exposure, or several lights together)';
  return { ...out, source: why, kind, per: per.slice(0, 4) };
}
