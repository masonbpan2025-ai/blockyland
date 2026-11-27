// The game's own horse as a film actor (film/guides/HORSE_RIDING.md): createHorseModel() from src/horseModel.js, the
// model a player rides in the game, wrapped so the director can pose it like any cast member (act, still, a route
// from cineGait.js) and a rider can sit on its saddle.
//
//   const h = gameHorse({ name: 'horseHa', coat: 0 });   // coats: HORSE_COATS order (0 white … 6 dark brown)
//   act(h, route(keys, { leg: h })(t), t, { y });          // the route's speed picks walk, trot or gallop
//   h.userData.seatY                                       // the saddle's top this frame, for the rider's `seat`
//
// The gait comes from the route, never by hand: the route's phase (half a cycle a step, its cadence from the speed)
// and its stride (how far the legs must swing to keep pace with the ground) blend three leg patterns:
//   walk    four beats, one leg at a time (hind-left, fore-left, hind-right, fore-right), body level
//   trot    diagonal pairs (fore-left with hind-right), a small bounce twice a cycle
//   gallop  hind-left, hind-right 0.75 rad later, then half a cycle on fore-left, fore-right 0.75 rad later (never
//           two legs locked together: that reads as a hop); a swing of about ±0.95 rad, the body pitching with the
//           stride, rising in the gathered moment, the head nodding against the pitch, the tail streaming
import * as T from 'three';
import { createHorseModel, HORSE_COATS } from '../horseModel.js';

const CACHE = {};
const SEAT = 1.43; // top of the model's saddle-seat (local y 1.38 + half its 0.1 height)
const clamp01 = x => Math.max(0, Math.min(1, x));
const smooth = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };

// leg order from createHorseModel: 0 fore-left, 1 fore-right, 2 hind-left, 3 hind-right
const WALK = [Math.PI * .5, Math.PI * 1.5, 0, Math.PI];
const TROT = [0, Math.PI, Math.PI, 0];
const GALLOP = [Math.PI, Math.PI + .75, 0, .75];

/** The leg swings, body pitch, lift and head nod of a horse at gait phase `ph`, with route stride `st` and run `run`. */
export function horseGait(ph, st, run = 0) {
  const gallop = smooth(.5, .62, st), trot = (1 - gallop) * smooth(.3, .8, run), walk = 1 - gallop - trot;
  const amp = [Math.min(.4, st * .8), Math.min(.6, st * 1.1), Math.min(1.0, .3 + st)];
  const legs = [0, 1, 2, 3].map(i => walk * Math.sin(ph + WALK[i]) * amp[0] + trot * Math.sin(ph + TROT[i]) * amp[1] + gallop * Math.sin(ph + GALLOP[i]) * amp[2]);
  const pitch = gallop * Math.sin(ph + 2.2) * .09;
  const lift = gallop * Math.max(0, Math.sin(ph - .9)) * .15 + trot * Math.abs(Math.sin(ph)) * .05 + walk * Math.abs(Math.sin(ph)) * .012 * st;
  const nod = -gallop * Math.sin(ph + 2.2) * .13 + trot * Math.sin(ph * 2) * .04 + walk * Math.sin(ph * 2) * .06 * Math.min(1, st * 3);
  return { legs, pitch, lift, nod, gallop, trot, walk };
}

/** A film actor made of the game's horse model. coat: index into HORSE_COATS; marking: 0-4; scale: the whole horse. */
export function gameHorse({ name = 'horse', coat = 3, marking = 0, scale = 1.12, saddle = true, bridle = true, armour = false } = {}) {
  const h = createHorseModel(coat, marking, CACHE);
  h.saddleMesh.visible = saddle; h.bridleMesh.visible = bridle; h.armorMesh.visible = armour;
  // Anchor directly inside saddleMesh at exact top-center of saddle-seat (0, 1.38 + 0.05, -0.08) so rider sits dead-center across walk, gallop, pitch & rear
  const seatAnchor = new T.Object3D();
  seatAnchor.name = 'seat-anchor';
  seatAnchor.position.set(0, SEAT, -0.08);
  h.saddleMesh.add(seatAnchor);

  const fig = new T.Group(); fig.name = name; fig.props = {}; fig.isHorse = true;
  const turn = new T.Group(); turn.rotation.y = Math.PI; fig.add(turn); // the model faces +z, actors face -z
  turn.add(h.mesh);
  fig.model = h; fig.legs = h.legs; fig.head = h.head; fig.torso = h.mesh.getObjectByName('torso'); fig.props.tail = h.tail;
  fig.seatAnchor = seatAnchor;
  fig.legLen = .82; fig.baseScale = scale; fig.scale.setScalar(scale); fig.height = 1.75 * scale; fig.coat = HORSE_COATS[coat];
  fig.saddle = SEAT;
  fig.face = { set() {} };
  const _seatW = new T.Vector3();
  fig.poseFn = (f, q) => {
    f.userData.gait = q;
    const g = horseGait(q.phase ?? 0, q.stride ?? 0, q.run ?? 0);
    h.legs.forEach((leg, i) => { leg.rotation.set(g.legs[i], 0, 0); });
    let pitch = g.pitch, lift = g.lift;
    // model faces +Z, so h.mesh.rotation.x = -pitch raises the nose UP (+pitch) and drops +Z down when pitch < 0.
    // On q.rear, pitch nose skyward and compensate lift so hind hooves (z = -0.55) stay grounded on sand/turf.
    if (q.rear) {
      const a = q.rear * .72;
      pitch += a;
      lift += Math.sin(a) * .55;
      h.legs[0].rotation.x = h.legs[1].rotation.x = -q.rear * 1.15 + Math.sin((q.breathe ?? 0) * 8) * .28 * q.rear;
      h.legs[2].rotation.x = h.legs[3].rotation.x = q.rear * .38;
    }
    h.mesh.position.set(0, lift, 0); h.mesh.rotation.set(-pitch, 0, 0);
    h.head.rotation.set((q.headPitch ?? 0) + (q.graze ?? 0) * 1.1 + g.nod + Math.sin((q.breathe ?? 0) * .9) * .03 * g.walk - (q.rear ?? 0) * .22, q.headYaw ?? 0, 0);
    h.tail.rotation.set(-.35 - .85 * g.gallop - .35 * g.trot + Math.sin((q.breathe ?? 0) * 1.3) * .08, 0, Math.sin((q.breathe ?? 0) * .9) * (g.gallop ? .06 : .18));
    f.position.set(q.x ?? 0, q.y ?? 0, q.z ?? 0); f.rotation.set(0, q.yaw ?? 0, q.roll ?? 0);
    f.scale.setScalar(scale);
    f.updateMatrixWorld(true);
    seatAnchor.getWorldPosition(_seatW);
    f.userData.seatX = _seatW.x;
    f.userData.seatY = _seatW.y;
    f.userData.seatZ = _seatW.z;
    f.userData.seatPitch = pitch;
  };
  return fig;
}
