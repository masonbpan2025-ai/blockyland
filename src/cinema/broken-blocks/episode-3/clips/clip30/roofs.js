import * as T from 'three';
import { fire } from '../../../../brokenSetsGemini4.js';
import { G0 } from '../../sets.js';

// Westmarch's roofs burning (clip 9's `roofsAt`, copied from clip09/sets.js: it is not exported there and a clip's world is one stage): flames on the tops of the plains houses, found in the world as built, with smoke and four glows. `at` = placeAt3('westmarch').
const hs = (i, k) => { const v = Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
export function makeRoofs({ stage, scene, at, lamp = 40, size = 2.6 }) {
  const [OX, , OZ] = at(0, 0, 0), groundY = (x, z) => { const g = stage.groundAt?.(x + OX, z + OZ); return typeof g === 'number' && isFinite(g) ? g : G0; };
  const tops = []; for (let x = -38; x <= 38; x++) for (let z = -30; z <= 30; z++) { const y = groundY(x, z); if (y >= G0 + 3.5 && Math.abs(z) >= 3) tops.push({ x, y, z }); }
  const sites = []; for (const p of tops.sort((a, b) => a.x - b.x || b.y - a.y)) if (sites.length < 9 && sites.every(q => Math.hypot(q.x - p.x, q.z - p.z) >= 7)) sites.push(p);
  const flames = sites.map((p, i) => ({ p, i, fires: [[0, 0], [1.1, .5], [-.9, -.6]].map(([dx, dz]) => { const g = fire(scene, at(p.x + dx, p.y - .1, p.z + dz), { size: size + .5 * hs(i, 3), light: 0 }); for (const c of [...g.children]) if (c.isLight) g.remove(c); g.visible = false; return g; }) }));
  const SM = 14, smokes = sites.map((p, i) => { const geo = new T.BufferGeometry(), pos = new Float32Array(SM * 3); geo.setAttribute('position', new T.BufferAttribute(pos, 3));
    const pts = new T.Points(geo, new T.PointsMaterial({ color: 0x2c2826, size: 1.5, sizeAttenuation: true, transparent: true, opacity: .55, depthWrite: false })); pts.frustumCulled = false; pts.visible = false; scene.add(pts); return { pts, pos, p, i }; });
  const lamps = sites.slice(0, 4).map(p => { const l = new T.PointLight(0xff8a3c, 0, 26, 1.6); l.position.set(...at(p.x, p.y + 2.5, p.z)); scene.add(l); return l; });
  /** the roofs burning at film time t: `ignite(i)` is the time site i catches; `show` false hides them all (they are only in the flash's window) */
  const roofsAt = (t, ignite, show = true) => {
    flames.forEach(({ i, fires }) => { const k = show ? Math.min(1, Math.max(0, (t - ignite(i)) / 1.8)) : 0; fires.forEach((g, j) => { g.visible = k > .02; if (g.visible) g.userData.update(t + j * .31 + i, k); }); });
    smokes.forEach(({ pts, pos, p, i }) => { const k = show ? Math.min(1, Math.max(0, (t - ignite(i)) / 1.4)) : 0; pts.visible = k > .02; if (!pts.visible) return;
      for (let j = 0; j < SM; j++) { const u = ((t * .35 + j / SM + hs(i, j)) % 1), [x, y, z] = at(p.x + 1.2 * Math.sin(j * 2.1 + i) * (.4 + u) + 2.2 * u, p.y + .8 + u * 11 * k, p.z + 1.2 * Math.cos(j * 1.7 + i) * (.4 + u)); pos[j * 3] = x; pos[j * 3 + 1] = y; pos[j * 3 + 2] = z; }
      pts.geometry.attributes.position.needsUpdate = true; pts.material.opacity = .55 * Math.min(1, k * 1.5); });
    lamps.forEach((l, i) => { const k = show ? Math.min(1, Math.max(0, (t - ignite(i)) / 1.8)) : 0; l.intensity = lamp * k * (.85 + .15 * Math.sin(t * 13 + i * 2)); });
  };
  return { roofsAt, sites, groundY };
}
