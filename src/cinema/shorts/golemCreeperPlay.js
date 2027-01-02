// Beat-by-beat choreography for "Why Iron Golems Never Help Creepers" (21.0 s, 100% original main-game mobs).
import * as T from 'three';
import { BLAST, TIMING, SHOTS, shotBy } from './golemCreeperStory.js';
import { GY, PIT_SPOT } from './golemCreeperSet.js';

const clamp01 = x => Math.max(0, Math.min(1, x));
const S = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = (a, b, k) => a + (b - a) * k;

export function createPlay({ D, cast }) {
  const { still } = D;
  const { golem, baby, creeper1, creeper2, poppy } = cast;
  const tmp = new T.Vector3(), up = new T.Vector3(0, 1, 0);

  const handPoint = (fig, k, offset = [0, 0, 0]) => {
    fig.updateMatrixWorld(true);
    return fig['hand' + k].localToWorld(tmp.set(offset[0], offset[1], offset[2]));
  };

  function placeCreeper(c, x, y, z, yaw, { headYaw = 0, headPitch = 0, phase = 0, stride = 0, fuse = 0, flash = 0, tiltX = 0 } = {}) {
    c.visible = true;
    c.position.set(x, y, z);
    c.rotation.set(tiltX, yaw, 0, 'YXZ');
    c.head.rotation.set(headPitch, headYaw, 0, 'YXZ');
    c.poseLegs(phase, stride);
    c.setFuse(fuse, flash);
  }

  // Track Golem's footfalls for warm heavy footsteps in sound.
  const steps = [];
  for (let t = 2.68; t < 4.02; t += 0.44) steps.push(t);

  function update(t) {
    poppy.hide();
    creeper1.visible = false;
    creeper2.visible = false;

    const shot = (SHOTS.findLast(s => t >= s.at - 1e-9) ?? SHOTS[0]).n;
    const breath = Math.sin(t * 2.2);

    // ----------------------------------------------------------------- Shot 1 (0.0–2.6): Baby points at stuck Creeper #1
    if (shot === 1) {
      still(baby, -0.55, 1.35, -2.15, t, {
        y: GY,
        armR: [1.35 + 0.08 * Math.sin(t * 5), 0.12],
        elbowR: 0.28,
        armL: [0.15, -0.22],
        elbowL: 0.65,
        headYaw: -0.18 + 0.06 * Math.sin(t * 3),
        headPitch: -0.22,
        lean: 0.12,
      });
      // Golem stands just off-left watching curiously
      still(golem, -2.8, 0.9, -1.75, t, { y: GY, armL: [0.1, -0.06], armR: [0.1, 0.06], headYaw: -0.25, headPitch: -0.08 });
      placeCreeper(creeper1, PIT_SPOT.x, PIT_SPOT.y, PIT_SPOT.z, Math.PI * 0.78, {
        headYaw: 0.25 * Math.sin(t * 2.4),
        headPitch: -0.45 + 0.08 * Math.sin(t * 3.1),
      });
      return;
    }

    // ----------------------------------------------------------------- Shot 2 (2.6–5.6): Golem walks in, kneels, lifts Creeper #1
    if (shot === 2) {
      const walkU = S(2.6, 4.0, t);
      const gx = mix(-2.6, 1.45, walkU);
      const gz = mix(0.85, -0.35, walkU);
      const stride = (1 - S(3.85, 4.1, t)) * 0.9;
      const walkPhase = (t - 2.6) * 7.1;
      const reach = S(4.0, 4.45, t) * (1 - S(4.6, 5.45, t));
      const lift = S(TIMING.liftStart + 0.35, TIMING.liftDone, t);
      const crouch = 0.42 * reach + 0.08 * lift * (1 - S(5.2, 5.55, t));

      still(golem, mix(-2.6, 1.15, walkU), mix(0.85, -0.35, walkU), mix(-1.85, -1.25, S(3.1, 4.1, t)), t, {
        y: GY,
        phase: walkPhase,
        stride,
        crouch,
        lean: 0.36 * reach + 0.08 * lift,
        armL: [mix(0.15, 1.28, Math.max(reach, lift * 0.85)), -0.18],
        armR: [mix(0.15, 1.28, Math.max(reach, lift * 0.85)), 0.18],
        elbowL: mix(0.2, 0.45, lift),
        elbowR: mix(0.2, 0.45, lift),
        headPitch: -0.32 * reach + 0.15 * lift,
      });

      // Creeper #1 rises smoothly from the pit into the Golem's arms
      const cy = mix(PIT_SPOT.y, GY + 1.12, S(4.45, TIMING.liftDone, t));
      const cx = mix(PIT_SPOT.x, 2.35, S(4.45, TIMING.liftDone, t));
      const cz = mix(PIT_SPOT.z, -0.7, S(4.45, TIMING.liftDone, t));
      placeCreeper(creeper1, cx, cy, cz, 1.65, {
        headPitch: -0.18 + 0.12 * lift,
        phase: (t - 4.45) * 9,
        stride: lift > 0.02 && lift < 0.98 ? 0.65 : 0,
      });

      still(baby, -0.95, 2.15, -2.15, t, {
        y: GY,
        armL: [0.35, -0.2],
        armR: [0.4, 0.2],
        headYaw: -0.12 + 0.25 * walkU,
        headPitch: 0.12 * lift,
      });
      return;
    }

    // ----------------------------------------------------------------- Shot 3 (5.6–7.8): Golem gently sets Creeper #1 on the lane
    if (shot === 3) {
      const turnU = S(5.6, 6.25, t);
      const downU = S(6.0, TIMING.setDown, t);
      const gx = mix(1.05, 0.25, turnU);
      const gz = mix(0.15, 0.95, turnU);
      const bend = Math.sin(Math.PI * clamp01((t - 5.95) / 0.85));

      still(golem, gx, gz, mix(-1.25, -1.55, turnU), t, {
        y: GY,
        crouch: 0.36 * bend,
        lean: 0.32 * bend,
        armL: [mix(1.15, 0.22, downU), -0.16],
        armR: [mix(1.15, 0.22, downU), 0.16],
        elbowL: mix(0.5, 0.2, downU),
        elbowR: mix(0.5, 0.2, downU),
        headPitch: -0.22 * bend - 0.08 * downU,
      });

      const cx = mix(1.9, 1.85, downU);
      const cy = mix(GY + 1.0, GY, downU);
      const cz = mix(0.6, 1.05, downU);
      placeCreeper(creeper1, cx, cy, cz, 1.57, {
        headYaw: 0.08 * Math.sin(t * 2.5),
        headPitch: 0.06,
      });

      still(baby, -1.55, 2.25, -2.0, t, {
        y: GY,
        armL: [0.5 + 0.15 * Math.sin(t * 6), -0.2],
        armR: [0.5 - 0.15 * Math.sin(t * 6), 0.2],
        headYaw: 0.1,
        headPitch: 0.12,
      });
      return;
    }

    // ----------------------------------------------------------------- Shot 4 (7.8–10.0): Golem offers the single red Poppy!
    if (shot === 4) {
      const offer = S(7.8, 8.35, t);
      const nod = S(TIMING.nod[0], TIMING.nod[0] + 0.18, t) * (1 - S(TIMING.nod[0] + 0.22, TIMING.nod[1], t));
      still(golem, -0.45, 1.05, -1.52, t, {
        y: GY,
        armR: [mix(0.35, 1.18, offer) + 0.02 * breath, 0.08],
        elbowR: mix(0.2, 0.45, offer),
        armL: [0.08, -0.08],
        elbowL: 0.15,
        headPitch: -0.14 - 0.18 * nod,
        headYaw: 0.06,
      });
      const pR = handPoint(golem, 'R', [0, 0.02, -0.06]);
      poppy.put(pR, { yaw: 0.35, pitch: 0.18, scale: 1.08 });

      // Creeper stares blankly at the Poppy (yaw = +PI/2 faces -x toward Golem!)
      placeCreeper(creeper1, 1.95, GY, 1.05, Math.PI * 0.5, {
        headPitch: 0.12 * offer - 0.06 * nod,
        headYaw: 0.0,
      });
      still(baby, -1.85, 2.25, -2.0, t, { y: GY, headPitch: 0.12 });
      return;
    }

    // ----------------------------------------------------------------- Shot 5 (10.0–12.0): TSSssss... Creeper swells & flashes white!
    if (shot === 5) {
      const fuseU = clamp01((t - BLAST.fuseStart) / (BLAST.t - BLAST.fuseStart));
      // Accelerating white emissive flash (classic Minecraft Creeper blink)
      const flash = fuseU > 0 ? (Math.sin(fuseU * fuseU * 38) > -0.1 ? 1.0 : 0.12) : 0;
      const shock = S(11.35, 11.7, t);

      still(golem, -0.55, 1.05, mix(-1.52, -1.65, shock), t, {
        y: GY,
        armR: [1.05 - 0.25 * shock, 0.18],
        elbowR: 0.52,
        armL: [0.08 + 0.45 * shock, -0.12],
        headPitch: -0.14 + 0.1 * shock,
      });
      poppy.put(handPoint(golem, 'R', [0, 0.02, -0.06]), { yaw: 0.35, pitch: 0.18, scale: 1.08 });

      // Creeper faces slightly toward camera (yaw = 0.55 rad? remember front is -z -> PI = toward +z camera!)
      placeCreeper(creeper1, 1.95, GY, 1.05, Math.PI * 0.86, {
        headPitch: 0.04 - 0.08 * fuseU,
        fuse: fuseU,
        flash,
      });
      still(baby, -1.85, 2.25, -2.0, t, { y: GY, headPitch: 0.12 + 0.1 * shock });
      return;
    }

    // ----------------------------------------------------------------- Shot 6 (12.0–16.2): KABOOM! Golem shields Baby Villager!
    if (shot === 6) {
      const recoil = Math.exp(-3.2 * (t - BLAST.t)) * S(BLAST.t, BLAST.t + 0.12, t);
      const relax = S(14.5, 16.0, t);
      // Golem rotates sharply to shield Baby behind his vine-covered back/torso!
      still(golem, -0.55, 1.55, mix(-2.25, -0.45, relax), t, {
        y: GY,
        crouch: 0.22 * recoil + 0.14 * (1 - relax),
        lean: 0.26 * (1 - relax) + 0.08 * recoil,
        armL: [mix(1.1, 0.15, relax), mix(-0.65, -0.08, relax)],
        armR: [mix(1.1, 0.55, relax), mix(0.65, 0.1, relax)],
        elbowL: mix(0.75, 0.2, relax),
        elbowR: mix(0.75, 0.35, relax),
        headPitch: -0.2 * (1 - relax),
      });
      poppy.put(handPoint(golem, 'R', [0, 0.02, -0.06]), { yaw: 0.25, pitch: 0.14, scale: 1.05 });

      still(baby, -1.75, 2.45, -0.35, t, {
        y: GY,
        crouch: 0.18 * (1 - relax),
        armL: [mix(1.75, 0.25, relax), -0.25],
        armR: [mix(1.75, 0.25, relax), 0.25],
        elbowL: 1.2 * (1 - relax),
        elbowR: 1.2 * (1 - relax),
        headPitch: -0.25 * (1 - relax),
      });
      return;
    }

    // ----------------------------------------------------------------- Shot 7 (16.2–19.2): Smoke clears — Golem totally fine, holding Poppy!
    if (shot === 7) {
      const peek = S(TIMING.babyPeek, TIMING.babyPeek + 0.45, t);
      still(golem, -0.35, 1.65, Math.PI, t, { // yaw = PI faces +z camera squarely!
        y: GY,
        armR: [0.95 + 0.02 * breath, -0.05],
        elbowR: 0.72,
        armL: [0.06, -0.06],
        elbowL: 0.12,
        headPitch: 0.04,
        headYaw: 0.08 * S(17.4, 17.9, t),
      });
      poppy.put(handPoint(golem, 'R', [0, 0.02, -0.05]), { yaw: Math.PI + 0.2, pitch: 0.1, scale: 1.15 });

      // Baby villager peeks innocently out from behind Golem's left leg, facing +z camera!
      still(baby, mix(-0.75, -1.35, peek), mix(2.05, 1.65, peek), Math.PI, t, {
        y: GY,
        headYaw: -0.18 * peek,
        headPitch: 0.18 * peek,
        armL: [0.2, -0.15],
        armR: [0.2, 0.15],
      });
      return;
    }

    // ----------------------------------------------------------------- Shot 8 (19.2–21.0): Second Creeper drops straight back into the pit!
    const fallU = clamp01((t - TIMING.dropStart) / (TIMING.dropLand - TIMING.dropStart));
    const bounce = t > TIMING.dropLand ? Math.abs(Math.sin((t - TIMING.dropLand) * 10)) * Math.exp(-5.5 * (t - TIMING.dropLand)) * 0.28 : 0;
    const cy = fallU < 1 ? mix(8.3, PIT_SPOT.y, fallU * fallU) : PIT_SPOT.y + bounce;
    const lookUp = S(TIMING.dropLand + 0.05, TIMING.dropLand + 0.45, t);
    // Creeper faces toward camera-left (+z/-x)
    placeCreeper(creeper2, PIT_SPOT.x, cy, PIT_SPOT.z, Math.PI * 0.78, {
      headPitch: -0.45 * lookUp,
      headYaw: 0.12 * lookUp,
      phase: fallU < 1 ? (t - TIMING.dropStart) * 18 : 0,
      stride: fallU < 1 ? 0.9 : 0,
    });
    still(baby, -0.55, 1.35, -2.15, t, {
      y: GY,
      armR: [mix(0.4, 1.35, lookUp), 0.12],
      elbowR: 0.28,
      headPitch: -0.22 * lookUp,
      lean: 0.12 * lookUp,
    });
    still(golem, -2.8, 0.9, -1.75, t, { y: GY, armL: [0.1, -0.06], armR: [0.1, 0.06], headYaw: -0.25, headPitch: -0.08 });
  }

  return { update, steps };
}
