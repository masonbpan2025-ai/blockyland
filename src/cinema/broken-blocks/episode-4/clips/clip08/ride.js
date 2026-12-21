import * as T from 'three';
import * as R from '../../../../cineRide.js';
import { route } from '../../../../cineGait.js';
import { texBox } from '../../../../claudeStage.js';
import * as FS from '../../../../cineFigureSurface.js';

// Clip 8's four riders (II.1b: "they run for the horses and vault on, then gallop down the lane"): clip 2's mount (clip02/mount.js, HORSE_RIDING S2 `hurry`: R.quickOn from .4 s before the hands, a mounting block of .5 m,
// INVENTIONS I-13) made for N riders. The horses wait in the lane, facing west, the near (south) side to the wall; each man comes through the gate by his own timed route to the spot beside his horse, vaults, and
// gallops west (`away`). After the vault the film cuts, and each later gallop is its own path, laid out afresh in the lane at the cut (the lane is 70 m: four seconds of a gallop are 40 m): SEGMENTS.
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const FPS = 30, STEP = .5, QF = R.QUICK_FRAMES.on;
/** The coat lifted off black as clip 5 lifted Zoltan's horse: every material under lum .2 comes up to about .06 linear, so the horse reads as a horse at night. */
function liftHorse(horse) {
  horse.traverse(o => { for (const m of [].concat(o.material ?? [])) { if (!m?.color) continue; let lum = .3 * m.color.r + .59 * m.color.g + .11 * m.color.b;
    const im = m.map?.image; if (im?.width) { try { const cv = document.createElement('canvas'); cv.width = cv.height = 16; const g = cv.getContext('2d'); g.drawImage(im, 0, 0, 16, 16); const d = g.getImageData(0, 0, 16, 16).data; let a = 0, k = 0;
      for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 128) { a += (.3 * d[i] + .59 * d[i + 1] + .11 * d[i + 2]) / 255; k++; } if (k) lum *= a / k; } catch { lum = -1; } }
    const lin = x => (x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4), f = Math.min(24, Math.max(1, .1 / Math.max(lin(lum), 1e-4)));
    if (lum >= 0 && lum < .3) { if (m.map) { m.color.setRGB(1.12 * f * m.color.r, f * m.color.g, .86 * f * m.color.b); if (m.emissive) m.emissive.multiplyScalar(Math.min(f, 8)); } else m.color.setRGB(.07, .05, .04); m.needsUpdate = true; } } });
  let n = 0; horse.traverse(o => { for (const m of [].concat(o.material ?? [])) if (m?.userData?.surfaceFloor) { m.emissiveIntensity = 4.2; n++; } }); if (!n) FS.floorMaterials(horse, { level: .3 });
  for (const r of horse.reins ?? []) { const m = r.material.clone(); m.emissive?.setRGB(0, 0, 0); m.emissiveMap = null; m.emissiveIntensity = 0; m.userData = {}; m.color?.setRGB(.28, .17, .1); r.material = m; }
  horse.traverse(o => { if (o.isMesh && o.material?.vertexColors && !(horse.reins ?? []).includes(o)) { const m = o.material.clone(); m.emissive?.setRGB(0, 0, 0); m.emissiveMap = null; m.emissiveIntensity = 0; m.userData = {}; m.color?.setRGB(.55, .42, .32); o.material = m; } });   // (the stirrups' and saddle's steel took the same floor glow: the white "T" on every saddle)   // (the reins' shared vertex-coloured material took the horse's floor glow and bloomed white: their own now)
}
export const LANE_Z = -30.3;

/** riders: [{ fig, name, coat, hx (the horse's x), at (the hands on the saddle), keys: [[t, x, z, { yaw }]] (his route from where he stands to just short of the spot, place coords; the last key is the run's last point before the spot),
 *  zOff (his line in the gallops), xOff (his place in the column) }], segments: [{ from, to, x0, v }] */
export function makeRide({ scene, act, W2, F, riders, segments, stepMat }) {
  const V = (x, y, z) => new T.Vector3(x, y, z), W = W2, groundAt = () => F, WEST = R.headingOf(-1, 0);
  const pc = R.paceOf(1.68) / 1.25;
  const seatedAt = (h, f, a) => a + (QF.plant + QF.crouch + QF.push + QF.over + QF.seat) / FPS + R.quickPlan(h, f, { step: STEP }).climb;
  const items = riders.map((r, i) => {
    let horse = null, tried = [];
    for (const size of [r.size ?? 1.68, 1.6, 1.52, 1.44, 1.36, 1.28, 1.2, 1.1]) { const h = R.createRideHorse({ name: 'h' + r.name, coat: r.coat, size }); try { R.seatPlan(h.size, r.fig, { pad: h.pad }); R.quickPlan(h, r.fig, { step: STEP }); horse = h; break; } catch (e) { tried.push(size + ': ' + e.message.slice(0, 60)); try { const pl = R.seatPlan(h.size, r.fig); h.pad = pl.pad; R.seatPlan(h.size, r.fig, { pad: h.pad }); R.quickPlan(h, r.fig, { step: STEP }); horse = h; tried.push('(pad set to ' + pl.pad.toFixed(3) + ')'); break; } catch (e2) { tried.push('pad: ' + e2.message.slice(0, 60)); } } }
    if (!horse) { const f = r.fig; throw new Error('ride.js: no horse size seats ' + r.name + ' (legLen ' + f.legLen + ', baseScale ' + f.baseScale + ', leg ' + JSON.stringify(f.spec?.leg?.size) + ', hipX ' + f.legL?.position?.x + ', joint ' + f.legJoint + ') ' + tried.slice(0, 2).join(' | ')); }
    console.info('ride.js', r.name, 'horse size', horse.size, 'pad', horse.pad, tried.length ? 'after ' + tried.length + ' tries' : '');
    liftHorse(horse); horse.visible = false; scene.add(horse);
    const QS = seatedAt(horse, r.fig, r.at);
    // the horse: still, then away to the west (x decreasing in place coordinates)
    const pa = ([t, x, z]) => [t, ...W(x, z)];
    const gal = [[QS + .6, r.hx - 2.4 * pc], [QS + 1.1, r.hx - 8 * pc], [QS + 1.8, r.hx - 18 * pc], [QS + 3.2, r.hx - 40 * pc]].map(([t, x]) => [t, ...W(x, LANE_Z)]);
    const path0 = R.ridePath([[-2, ...W(r.hx, LANE_Z), { stop: true }], [QS - .03, ...W(r.hx, LANE_Z)], ...gal], { groundAt, horse, yaw0: WEST, phase: .2 + .17 * i });
    const on = R.quickOn(horse, r.fig, path0, { at: r.at, from: r.at - .4, step: STEP, back: .4, groundAt });
    const s = on.spot(on.from), e = on.spot(on.at), d = V(e.x - s.x, 0, e.z - s.z).normalize(), mid = [s.x - 1.2 * d.x, s.z - 1.2 * d.z];
    // his route: the keys given (place coords), then the run's last metres along the block's own line, up onto the block in its last .13 s
    const ks = r.keys.map(([t, x, z, o]) => { const [wx, wz] = W(x, z); return o ? [t, wx, wz, o] : [t, wx, wz]; });
    ks.push([on.from - 1.2 / 5.5, ...mid], [on.from, s.x, s.z]);
    const walk = route(ks, { leg: r.fig }); walk.t0 = ks[0][0];
    const L = Math.hypot(e.x - s.x, e.z - s.z) || 1, out = V(-d.z, 0, d.x), box = texBox(scene, [L + 1.6, STEP, .62], [(s.x + e.x) / 2 + out.x * .22, F + STEP / 2, (s.z + e.z) / 2 + out.z * .22], stepMat, [0, Math.atan2(-d.z, d.x), 0]); box.visible = false;
    const m = R.createMount(horse, r.fig, q => { const { x, z, yaw, ...rest } = q; act(r.fig, { x, z, yaw }, tNow, rest); });
    // the later gallops: one path per segment, all in the lane, riding west from x0 at v
    const segs = segments.map(sg => ({ ...sg, path: R.ridePath([[sg.from - 1.6, ...W(sg.x0 + (r.xOff ?? 0) + 1.6 * sg.v, r.zOff)], [sg.from, ...W(sg.x0 + (r.xOff ?? 0), r.zOff)], [sg.to + .6, ...W(sg.x0 + (r.xOff ?? 0) - (sg.to + .6 - sg.from) * sg.v, r.zOff)]], { groundAt, horse, yaw0: WEST, phase: .2 + .17 * i + sg.from }) }));
    return { r, horse, QS, path0, on, walk, box, m, segs, spot: s, i };
  });
  let tNow = 0;
  const horsesVisible = on => { for (const it of items) { it.horse.visible = on; it.box.visible = on; } };
  function pose(t, before) {
    tNow = t;
    for (const it of items) {
      const { r, horse, on, walk, m, box } = it, f = r.fig; horse.visible = true; box.visible = t < it.QS + 1;
      if (t < segments[0].from) {
        if (t < on.from) { horse.pose(it.path0.at(t)); if (t < walk.t0) { before(r.name, t); continue; } const w = walk(t), up = STEP * clamp((t - (on.from - .15)) / .13); act(f, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, run: w.run, y: F + up }, t, { ...(r.arms ? r.arms(t) : {}), y: F + up }); continue; }
        if (t < on.seated) { const q = on(t); horse.pose(on.horse(it.path0.at(t), t)); act(f, { x: q.x, z: q.z, yaw: q.yaw }, t, q); on.finish(q); continue; }
        m.ride(it.path0.at(t), { path: it.path0, hands: 'reins' }); continue;
      }
      const sg = [...it.segs].reverse().find(s => t >= s.from - 1e-6) ?? it.segs[0];
      m.ride(sg.path.at(t), { path: sg.path, hands: 'reins', extra: r.extra?.(t) });
    }
  }
  return { items, pose, horsesVisible, by: Object.fromEntries(items.map(it => [it.r.name, it])) };
}
