import fs from 'node:fs';
const f = 'src/cinema/broken-blocks/episode-1/clips/clip20.js'; let c = fs.readFileSync(f, 'utf8');
const a = c.indexOf('// the game\'s own tongue'), b = c.indexOf('const pV = G.perform(vira)');
c = c.slice(0, a) + `// the game's own tongue (src/frogBehavior.js FROG_MODEL's 'tongue' part, shown for FROG_TONGUE .35 s while it snaps): a flat strip lying on the lower jaw, 1.07 m long at size 2.4 (measured by clip20/frogbox.mjs); only its length is scaled (z, about its root), so it reaches the scroll.
// A sitting frog is pitched a little, so the tongue's own axis (measured on the posed frog: the way its centre moves as it is lengthened) is the line the scroll is caught on.
const tg = frog.vanillaParts.tongue, TONGUE_LEN = 1.072, K0 = 1.2, KMAX = 2.45, TONGUE_T = FROG_TONGUE.seconds, TF = .40; // (the tip is just inside the mouth at K0; the scroll is caught TF s after it leaves her hand, at the tip's farthest; the tongue goes out for half FROG_TONGUE and comes back for half)
const AXIS = (() => {
  frog.pose({ ...frogPath.at(0), headDown: .5 }); frog.rotation.y = FROG_FACE; frog.parts.tongue.visible = true;
  const centre = k => { tg.scale.z = k; frog.updateMatrixWorld(true); return new T.Box3().setFromObject(frog.parts.tongue).getCenter(V()); };
  const c1 = centre(1), c2 = centre(2), d = c2.clone().sub(c1).normalize(); tg.scale.z = 1; frog.parts.tongue.visible = false; frog.updateMatrixWorld(true);
  return { d, root: tg.getWorldPosition(V()) };
})();
const tipAt = k => AXIS.root.clone().addScaledVector(AXIS.d, TONGUE_LEN * k);
const catchPt = () => tipAt(KMAX), frogMouth = () => tipAt(1.25);
` + c.slice(b);
const a2 = c.indexOf('const tongueTip = u =>'), b2 = c.indexOf('function chuFigures');
c = c.slice(0, a2) + `const tongueK = u => { const o = TONGUE_T / 2, out = clamp((u - (TF - o)) / o), back = clamp((u - TF) / o); return K0 + (KMAX - K0) * (out - back); };
` + c.slice(b2);
const a3 = c.indexOf('  const tg = frog.vanillaParts.tongue, snapping'), b3 = c.indexOf('// ================================================================== Qi:');
c = c.slice(0, a3) + `  const snapping = u > TF - o && u < TF + o; frog.parts.tongue.visible = snapping;
  scVira.visible = false;
  if (u < 0) inHand(scVira, vira, 'R');
  else if (u < TF) { scVira.visible = true; scVira.position.copy(flyV.at(u)); scVira.rotation.set(u * 9, 0, 1.2); }
  else if (snapping) scVira.visible = tongueK(u) > K0 + .05; // (the scroll rides the tip back and is gone into the mouth)
  if (snapping) { const k = tongueK(u); tg.scale.z = k; if (u >= TF) { scVira.position.copy(tipAt(k)); scVira.rotation.set(0, FROG_FACE, 1.2); } }
}

` + c.slice(b3);
fs.writeFileSync(f, c);
