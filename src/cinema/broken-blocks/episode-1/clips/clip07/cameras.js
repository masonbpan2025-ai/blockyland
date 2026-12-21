import * as T from 'three';
import * as C from '../../../../cineCrowdShots.js';
import { performanceTime, S_, SHOTS } from './timeline.js';

// Measured lenses from the annotated story. In the departure track, the lens follows the gait mark.
export function makeCameras(place, walkPosition) {
  const frames = {
    noLook: [[30.55, 5.55, 12.6], [29.9, 7.3, 2.6], 32, [30.5, 5.55, 12.2], [29.9, 7.35, 2.6], 30],
    guardsPart: [[29.5, 8, 64.7], [29.5, 5.7, 75.2], 39, [29.5, 7.85, 65.2], [29.5, 5.6, 75.2], 38],
    circlet: [[26.08, 5.83, 9.40], [28.78, 5.69, 7.76], 49, [26.06, 5.81, 8.70], [28.77, 5.48, 7.48], 48],
    seleneWatches: [[31.09, 7.86, 6.8], [30.95, 8.25, 2.47], 24, [31.1, 7.88, 6.46], [30.95, 8.24, 2.47], 23],
    bramEyes: [[31.05, 5.65, 69.70], [32.93, 5.54, 71.60], 37, [31.16, 5.64, 69.76], [32.93, 5.54, 71.60], 36],
    gateCloses: [[29.5, 6.1, 68.6], [29.3, 5.4, 78.5], 40, [29.5, 6.05, 68.9], [29.3, 5.4, 79], 38],
    empress: [[30.6, 8.45, 7.6], [30.55, 8.37, 4.55], 27, [30.53, 8.43, 7.33], [30.55, 8.38, 4.55], 25],
    heirUp: [[26.80, 8.18, 9.65], [29.98, 8.42, 5.48], 39, [26.94, 8.22, 9.35], [29.98, 8.49, 5.46], 38],
    beaming: [[32.36, 8.53, 9.12], [29.94, 8.76, 5.36], 41, [32.23, 8.56, 8.91], [29.97, 8.78, 5.34], 40],
    gifts: [[63.9, 6.3, 4.7], [58.6, 4.82, -.55], 42, [63.6, 6.28, 4.4], [58.6, 4.82, -.62], 40],
    stillNothing: [[59.05, 5.22, 1.96], [58.84, 5.06, -1.8], 38, [59.0, 5.22, 1.76], [58.83, 5.1, -1.82], 36],
    gasp: [[60.3, 5.7, 1.6], [63.45, 5.52, .85], 35, [60.45, 5.68, 1.48], [63.46, 5.53, .86], 34],
    juggle: [[54.3, 7.03, 2.9], [58.5, 6.31, 4], 42, [54.10, 6.94, 2.70], [58.42, 4.99, 5.16], 43],
    slime: [[62.8, 5.65, -.65], [61.1, 5.28, 2.43], 45, [63.02, 5.68, -.42], [60.3, 4.80, 2.6], 44],
    dance: [[57.05, 5.52, -.54], [56.41, 5.99, 4.01], 43, [57.0, 5.54, -.40], [56.41, 6.02, 4.01], 42],
    nervousLaugh: [[60.57, 5.65, 3.42], [63.35, 5.55, .92], 37, [60.68, 5.65, 3.35], [63.35, 5.55, .92], 36],
    freeze: [[59.60, 6.61, -3.82], [58.37, 4.99, 3.16], 47, [59.55, 6.60, -3.67], [58.35, 4.98, 3.13], 46],
    notFunny: [[57.64, 5.42, 1.43], [57.91, 5.49, -1.58], 31, [57.67, 5.43, 1.31], [57.91, 5.49, -1.58], 30],
  };
  const lenses = Object.fromEntries(Object.entries(frames).map(([id, [pos, look, fov, pos1, look1, fov1]]) => {
    const [start, end] = S_[id];
    const flight = C.flight([
      { t: start, pos: place(...pos), look: place(...look), fov },
      { t: end, pos: place(...pos1), look: place(...look1), fov: fov1 },
    ]);
    return [id, t => flight(start + T.MathUtils.smoothstep(t, start, end) * (end - start))];
  }));
  lenses.walkOut = t => {
    const p = walkPosition(performanceTime('walkOut', t));
    const k = T.MathUtils.smoothstep(t, ...S_.walkOut);
    return { pos: new T.Vector3(p.x + .65 + 2.62 * k, 5.74, p.z + 4.02 - 1.43 * k), look: new T.Vector3(p.x + .43, 5.02, p.z + .1), fov: 38 - k };
  };
  const subjects = {
    noLook: ['emperor', 'selene'], circlet: ['maren', 'ilian'], seleneWatches: ['selene'], walkOut: ['maren', 'ilian'],
    bramEyes: ['bram'], empress: ['selene'], heirUp: ['valen', 'emperor', 'selene'], beaming: ['emperor', 'valen', 'selene'],
    gifts: ['emperor', 'selene'], stillNothing: ['emperor', 'selene'], gasp: ['cA', 'cB'],
    juggle: ['jester'], dance: ['emperor'], nervousLaugh: ['cA', 'cB'], notFunny: ['selene'],
  };
  const close = new Set(['circlet', 'seleneWatches', 'walkOut', 'bramEyes', 'empress', 'beaming', 'stillNothing', 'gasp', 'nervousLaugh', 'notFunny']);
  const head = fig => fig.head.localToWorld(new T.Vector3(0, .29, -.12));
  return (rig, people) => rig.shots(SHOTS.map(shot => {
    const { id, at, scene } = shot;
    const actors = (subjects[id] ?? []).map(name => people[name]);
    const bounce = { color: '#f2c8a8', intensity: id === 'bramEyes' || id === 'circlet' ? .7 : .52, az: 20, el: -8 };
    const camera = t => {
      const c = lenses[id](t);
      if (actors.length === 1 && actors[0].visible) return C.fewLens(c, head(actors[0]), { behind: 3 });
      if (actors.length > 1) {
        const heads = actors.filter(a => a.visible).map(head);
        if (heads.length > 1) return C.fewSharp(c, heads, { behind: 4 });
      }
      return C.deepLens(c, c.look.distanceTo(c.pos), 7);
    };
    const look = close.has(id) && actors.length ? { name: 'natural', subject: actors[0], expose: true, bounce }
      : { name: 'natural', subject: t => lenses[id](t).look };
    return { at, name: id, scene, cam: camera, look };
  }));
}
