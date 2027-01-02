// "Iron Golem vs Warden": 100% original main-game Minecraft mobs built strictly from vanilla sheets (originalMobs.js).
// Zero Broken Blocks imports, zero human faces/armor/fingers (open stays 0 on every BODY_FIGHT key).
import * as T from 'three';
import { createVanillaIronGolem, createVanillaWarden } from './originalMobs.js';
import { fighterRig, jointCaps } from '../cineBodyFightOpus.js';

export async function buildCast(scene) {
  const golem = await createVanillaIronGolem({ name: 'golem', scale: 0.98 });
  const warden = await createVanillaWarden({ name: 'warden', scale: 0.93 });

  // Attach turning ankles + shoulder/hip joint caps (open stays 0 in moves so blocky fists stay clenched).
  fighterRig(golem, { skin: '#b5aca0' });
  jointCaps(golem);
  fighterRig(warden, { skin: '#0f2027' });
  jointCaps(warden);

  // Crisp red Iron Golem eye glow accents (subtle, matching vanilla dark-red eyes)
  const eyeMat = new T.MeshBasicMaterial({ color: '#ff2b2b', transparent: true, opacity: 0.65, side: T.DoubleSide });
  const [, hh, hd] = golem.spec.head.size;
  for (const sx of [-1, 1]) {
    const px = 1 / 16;
    const eye = new T.Mesh(new T.PlaneGeometry(1.1 * px, 0.9 * px), eyeMat);
    eye.position.set(sx * 2.2 * px, hh * 0.44, -hd / 2 - 0.01);
    eye.rotation.y = Math.PI;
    golem.head.add(eye);
  }
  golem.props.setEyeGlow = (v = 0.5) => {
    eyeMat.opacity = Math.max(0.15, Math.min(1, v));
  };

  golem.userData.hero = true;
  warden.userData.hero = true;
  scene.add(golem, warden);
  return { golem, warden };
}
