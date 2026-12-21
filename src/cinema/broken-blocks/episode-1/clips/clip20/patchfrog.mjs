import fs from 'node:fs';
const f = 'src/cinema/broken-blocks/episode-1/clips/clip20.js'; let c = fs.readFileSync(f, 'utf8');
const a = c.indexOf('const VIRA = M('), b = c.indexOf('// ================================================================== Qi:');
if (a < 0 || b < 0) throw new Error('markers');
c = c.slice(0, a) + `const VIRA = M('chu', -76.75, 44.05, -100 * PI / 180), FROG_AT = W2('chu', -79.3, 47.0), CHU_Y = G_.chu(-76.75, 44.05);
const FROG_YAW0 = -150 * PI / 180, FROG_FACE = yawTo(FROG_AT, [VIRA.x, VIRA.z]); // (B-60: it turns to face the scroll's way before the snap: the game's frog faces its prey; a film's body faces -z at yaw 0)
const angDiff = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
const frog = createRideBeast({ kind: 'frog', name: 'frogVira' }); scene.add(frog);
const frogPath = ridePath([[0, FROG_AT[0], FROG_AT[1], { stop: true }], [60, FROG_AT[0], FROG_AT[1], { stop: true }]], { horse: frog, groundAt: () => CHU_Y, yaw0: FROG_YAW0 });
// the game's own tongue (src/frogBehavior.js FROG_MODEL's 'tongue' part, shown for FROG_TONGUE .35 s while it snaps): a flat strip lying on the lower jaw, its tip 0.32 m in front of the frog's middle (measured by clip20/frogbox.mjs at size 2.4: the mouth is 0.60 in front); only its length is scaled (z about its root: the tip is 1.072 k - .752 in front), so it reaches the scroll
const fdir = yaw => V(-Math.sin(yaw), 0, -Math.cos(yaw));
const FROG_FRONT = .60, REACH = 1.3, TONGUE_T = FROG_TONGUE.seconds, TF = .40; // (the scroll is caught REACH in front of the mouth, TF s after it leaves her hand; the tongue goes out for half FROG_TONGUE and comes back for half)
const frogMouth = () => V(FROG_AT[0], CHU_Y + .55, FROG_AT[1]).addScaledVector(fdir(FROG_FACE), FROG_FRONT);
const catchPt = () => frogMouth().addScaledVector(fdir(FROG_FACE), REACH);
const pV = G.perform(vira); G.hold(pV, S.chu - .1, 'R', CARRY);
const mV = pV.add(E.TOSS, G.toss(vira, { side: 'R', at: () => catchPt().add(V(0, .25, 0)) }));
const HAND0 = P('chu', -76.75, CHU_Y + 1.3, 44.05), flyV = G.flight(HAND0, catchPt(), { time: TF });
const frogYaw = t => FROG_YAW0 + angDiff(FROG_YAW0, FROG_FACE) * ease(mV.release - .75, mV.release - .15, t);
const tongueTip = u => { const o = TONGUE_T / 2, out = clamp((u - (TF - o)) / o), back = clamp((u - TF) / o); return FROG_FRONT - .1 + (REACH + .1) * (out - back); }; // (the tip's distance in front of the frog's middle)
function chuFigures(t) {
  const posed = pV.pose(t, VIRA, { ...idle.vira(t), y: VIRA.y }); act(vira, VIRA, t, posed);
  const u = t - mV.release, o = TONGUE_T / 2, open = ease(TF - o - .3, TF - o, u) * (1 - ease(TF + o - .02, TF + o + .25, u));
  frog.visible = true; frog.pose({ ...frogPath.at(t), headDown: .5 - .5 * open, headYaw: .08 * Math.sin(t * .6) * (1 - ease(mV.release - .75, mV.release - .15, t)) }); frog.rotation.y = frogYaw(t);
  const tg = frog.vanillaParts.tongue, snapping = u > TF - o && u < TF + o; frog.parts.tongue.visible = snapping;
  scVira.visible = false;
  if (u < 0) inHand(scVira, vira, 'R');
  else if (u < TF) { scVira.visible = true; scVira.position.copy(flyV.at(u)); scVira.rotation.set(u * 9, 0, 1.2); }
  else if (snapping) { // the scroll is on the tongue's tip, drawn back into the mouth
    const d = tongueTip(u); tg.scale.z = (d + .752) / 1.072; frog.updateMatrixWorld(true);
    scVira.visible = d > FROG_FRONT - .02; scVira.position.set(FROG_AT[0], CHU_Y + .55, FROG_AT[1]).addScaledVector(fdir(FROG_FACE), d); scVira.rotation.set(0, FROG_FACE, 1.2);
  }
  if (u > TF - o && u <= TF) { const d = tongueTip(u); tg.scale.z = (d + .752) / 1.072; }
}

` + c.slice(b);
c = c.replace(`frog.visible = false; tongue.visible = false;`, `frog.visible = false; frog.parts.tongue.visible = false;`);
c = c.replace(`debug: { stage, sets, at: AT, ground: G_, army, rideTracks, frog, pI, IL_STAND, DOOR }`, `debug: { stage, sets, at: AT, ground: G_, army, rideTracks, frog, pI, IL_STAND, DOOR, mV, catchPt, frogMouth }`);
fs.writeFileSync(f, c);
