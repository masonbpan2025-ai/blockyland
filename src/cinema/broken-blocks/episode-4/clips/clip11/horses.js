import * as R from '../../../../cineRide.js';

// Clip 11's two horses grazing by the road, in the morning: the game's horse (cineRide's createRideHorse, standing: standState, the head down at the grass), coats of clip 8's (chestnut, creamy). By day they are left as the game has them; only
// the tack (the vertex-coloured saddle, bridle and reins) is cloned without its floor glow so no white reins or stirrups (I-19's last lines). Each crops (the head nods, the tail swishes, the ears turn) on the film's clock and blows at `blowAt`.
export function dayHorse(horse) {
  for (const r of horse.reins ?? []) { const m = r.material.clone(); m.emissive?.setRGB(0, 0, 0); m.emissiveMap = null; m.emissiveIntensity = 0; m.userData = {}; m.color?.setRGB(.28, .17, .1); r.material = m; }
  horse.traverse(o => { if (o.isMesh && o.material?.vertexColors && !(horse.reins ?? []).includes(o)) { const m = o.material.clone(); m.emissive?.setRGB(0, 0, 0); m.emissiveMap = null; m.emissiveIntensity = 0; m.userData = {}; m.color?.setRGB(.55, .42, .32); o.material = m; } });
}
/** specs: [{ name, coat, size, x, z (world), yaw, blowAt, seed }] -> { horses, pose(t) } */
export function makeHorses({ scene, F, specs }) {
  const horses = specs.map(s => { const h = R.createRideHorse({ name: s.name, coat: s.coat, size: s.size }); dayHorse(h); scene.add(h); return { ...s, h }; });
  function pose(t) {
    for (const s of horses) {
      const st = R.standState(s.h.size, { x: s.x, z: s.z, yaw: s.yaw, G: F }), k = s.seed ?? 0, blow = Math.exp(-(((t - s.blowAt) / .5) ** 2));
      st.headDown = .56 + .05 * Math.sin(t * .8 + k) + .16 * blow;   // (grazing: the head at the grass, lifting a little between mouthfuls; up at the blow)
      st.neck = .72 + .02 * Math.sin(t * .6 + k);
      st.ears = [.12 + .1 * Math.sin(t * 1.3 + k) * Math.max(0, Math.sin(t * .37 + k)) + .25 * blow, .12 + .08 * Math.sin(t * 1.1 + 2 + k) * Math.max(0, Math.sin(t * .29 + k))];
      st.tail = [.2 + .12 * Math.sin(t * 1.4 + k), -.2, -.12]; st.tailSide = .12 * Math.sin(t * .9 + k);
      s.h.pose(st);
    }
  }
  return { horses, pose };
}
