import * as T from 'three';
import { blockTex } from '../../../../claudeStage.js';
import { brazier } from '../../../../brokenSetsGemini4.js';
import * as K from '../common.js';
import { E } from './timeline.js';

// the Ashen March, local to place 'ash' (SITES.ash: door [-84,110], camp [-84,98]); the frame's opening is x -87..-80, y 5..14
export const DOOR = [-83.5, 5, 110.5];
export const CAMP = [-84, 4, 98.6];
export const LANES = [{ x: -85.6, z: 104.6 }, { x: -81.4, z: 108.8 }];
export const SUN = new T.Vector3(-.88, .10, .46).normalize();

const DUSK = {
  sun: [-.88, .10, .46], sunColor: 0xff7a48, sunI: 1.5, exposure: 1.06,
  hemiSky: 0x7a6e98, hemiGround: 0x5d4f5a, hemiI: 1.0, top: 0x2d2348,
  fog: 0x4c3c55, glow: 0x9a4d4a, hills: 0x4a4254,
};

export async function makeSets() {
  const { stage, layout } = await K.buildWorld({ places: ['ash'], gameLand: true });
  const { scene } = stage;
  const at = (x, y, z) => K.placeAt('ash', [x, y, z], layout);
  const camp = brazier(scene, at(...CAMP), .8), far = brazier(scene, at(-76.5, 4, 102.5), .62);
  const lamp = (pos, color, intensity, distance) => { const l = new T.PointLight(color, intensity, distance, 2); l.position.set(...at(...pos)); scene.add(l); return l; };
  lamp([-86, 6.4, 99], 0xff8a3c, 16, 12);
  lamp([-76.5, 5.8, 103], 0xff8a3c, 9, 9);
  const glow = lamp([-83.5, 9.5, 109.2], 0x9a52ff, 0, 34);
  // the Door's swirl: the game's nether portal picture, two layers sliding past each other (INVENTIONS: the game has no portal for a standing frame)
  const tex = await blockTex('nether_portal.png');
  const layers = [0, 1].map(i => {
    const map = tex.clone(); map.needsUpdate = true; map.wrapS = map.wrapT = T.RepeatWrapping; map.repeat.set(7, 9);
    const mat = new T.MeshBasicMaterial({ map, color: i ? 0xb48cff : 0x7d3cff, transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: i === 0, blending: i ? T.AdditiveBlending : T.NormalBlending });
    const mesh = new T.Mesh(new T.PlaneGeometry(7, 9), mat);
    mesh.position.set(...at(DOOR[0], 9.5, DOOR[2] - .02 * i)); mesh.visible = false; scene.add(mesh);
    return { map, mat, mesh };
  });
  // two strikes' sparks: little hot specks thrown from the frame's foot
  const sparks = Array.from({ length: 14 }, (_, k) => {
    const m = new T.Mesh(new T.BoxGeometry(.035, .035, .035), new T.MeshBasicMaterial({ color: k % 2 ? 0xffc866 : 0xff8a30 }));
    m.visible = false; scene.add(m); return { m, a: k * 2.4, v: .8 + (k % 5) * .22 };
  });
  const flash = lamp([-83.5, 5.7, 109.6], 0xffa04a, 0, 6);
  K.gameLook(stage, { renderDistance: 12, sunDirection: () => SUN });
  let lit = false;
  function light(_, t) {
    if (!lit) { lit = true; K.applyLight(stage, DUSK, 'ashenMarch'); }
    camp.userData.fire.userData.update(t, 1); far.userData.fire.userData.update(t, 1);
    const fill = T.MathUtils.smoothstep(t, E.FILL, E.FILL + 1.0);
    layers.forEach(({ map, mat, mesh }, i) => {
      mesh.visible = fill > 0;
      mat.opacity = i ? .5 * fill : fill; mat.transparent = fill < 1 || !!i;
      map.offset.set(.05 * Math.sin(t * .9 + i * 2), (i ? -1 : 1) * t * .22);
    });
    glow.intensity = 70 * fill * (.9 + .1 * Math.sin(t * 7)) + 14 * T.MathUtils.smoothstep(t, E.FILL - .3, E.FILL);
    const u = [E.STRIKE1, E.STRIKE2].map(s => t - s).find(d => d >= 0 && d < .45);
    const f = u === undefined ? 0 : 1 - u * 2.2;
    sparks.forEach(({ m, a, v }) => {
      m.visible = u !== undefined; if (u === undefined) return;
      m.position.set(...at(-83.5 + .5 * Math.cos(a) * u, 5.45 + v * u - 3.2 * u * u, 109.95 - .6 * u * (1 + Math.sin(a))));
    });
    flash.intensity = 22 * f;
  }
  return { stage, scene, at, light };
}
