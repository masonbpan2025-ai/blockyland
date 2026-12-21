import * as T from 'three';
import * as R from '../../../../cineRide.js';
import * as FS from '../../../../cineFigureSurface.js';

// Clip 9's two horses, tethered to the oak's trunk in the dark: the game's horse (cineRide's createRideHorse, standing: standState), coats that read at night (chestnut, creamy), lifted off black as clip 8's (liftHorse, I-19: the vertex-coloured
// tack cloned with no floor glow so no white reins or saddle), the floor glow turned down so the fire, not the glow, lights them. Each breathes (head nods, tail swish, ears) on the film's clock and blows at `blowAt`.
const { PI } = Math;
export function liftHorse(horse, glow = 2.4) {
  horse.traverse(o => { for (const m of [].concat(o.material ?? [])) { if (!m?.color) continue; let lum = .3 * m.color.r + .59 * m.color.g + .11 * m.color.b;
    const im = m.map?.image; if (im?.width) { try { const cv = document.createElement('canvas'); cv.width = cv.height = 16; const g = cv.getContext('2d'); g.drawImage(im, 0, 0, 16, 16); const d = g.getImageData(0, 0, 16, 16).data; let a = 0, k = 0;
      for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 128) { a += (.3 * d[i] + .59 * d[i + 1] + .11 * d[i + 2]) / 255; k++; } if (k) lum *= a / k; } catch { lum = -1; } }
    const lin = x => (x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4), f = Math.min(24, Math.max(1, .1 / Math.max(lin(lum), 1e-4)));
    if (lum >= 0 && lum < .3) { if (m.map) { m.color.setRGB(1.12 * f * m.color.r, f * m.color.g, .86 * f * m.color.b); if (m.emissive) m.emissive.multiplyScalar(Math.min(f, 8)); } else m.color.setRGB(.07, .05, .04); m.needsUpdate = true; } } });
  let n = 0; horse.traverse(o => { for (const m of [].concat(o.material ?? [])) if (m?.userData?.surfaceFloor) { m.emissiveIntensity = glow; n++; } }); if (!n) FS.floorMaterials(horse, { level: .2 });
  for (const r of horse.reins ?? []) { const m = r.material.clone(); m.emissive?.setRGB(0, 0, 0); m.emissiveMap = null; m.emissiveIntensity = 0; m.userData = {}; m.color?.setRGB(.28, .17, .1); r.material = m; }
  horse.traverse(o => { if (o.isMesh && o.material?.vertexColors && !(horse.reins ?? []).includes(o)) { const m = o.material.clone(); m.emissive?.setRGB(0, 0, 0); m.emissiveMap = null; m.emissiveIntensity = 0; m.userData = {}; m.color?.setRGB(.55, .42, .32); o.material = m; } });
}
/** specs: [{ name, coat, size, x, z (world), yaw, blowAt, seed }] -> { horses, pose(t) } */
export function makeHorses({ scene, F, specs }) {
  const horses = specs.map(s => { const h = R.createRideHorse({ name: s.name, coat: s.coat, size: s.size }); liftHorse(h); scene.add(h); return { ...s, h }; });
  function pose(t) {
    for (const s of horses) {
      const st = R.standState(s.h.size, { x: s.x, z: s.z, yaw: s.yaw, G: F }), k = s.seed ?? 0, blow = Math.exp(-(((t - s.blowAt) / .5) ** 2));
      st.headDown = .56 + .05 * Math.sin(t * .8 + k) + .16 * blow;                       // the head nods a little; it dips at the blow
      st.neck = .72 + .02 * Math.sin(t * .6 + k);
      st.ears = [.12 + .1 * Math.sin(t * 1.3 + k) * Math.max(0, Math.sin(t * .37 + k)) + .25 * blow, .12 + .08 * Math.sin(t * 1.1 + 2 + k) * Math.max(0, Math.sin(t * .29 + k))];
      st.tail = [.2 + .12 * Math.sin(t * 1.4 + k), -.2, -.12]; st.tailSide = .12 * Math.sin(t * .9 + k);
      s.h.pose(st);
    }
  }
  return { horses, pose };
}
