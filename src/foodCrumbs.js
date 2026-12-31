// The crumbs of what is being eaten: little squares cut from the food's own picture, from the mouth, falling
// (Java's LivingEntity.spawnItemParticles and BreakingItemParticle).
import * as THREE from 'three';

const TICK = 1 / 20;

export class FoodCrumbs {
  /** `visuals()`: the item pictures (itemVisuals.js), or null until there are some. `world` stops crumbs at the ground. */
  constructor(scene, visuals, world = null) { this.scene = scene; this.visuals = visuals; this.world = world; this.crumbs = []; }

  /** `count` crumbs of the item `id` from the mouth of whoever stands at `position` and looks along `yaw` and `pitch`. */
  bite({ position, yaw = 0, pitch = 0, eyeHeight = 1.62 }, id, count) {
    const visuals = this.visuals?.();
    if (!visuals || id === null || id === undefined) return;
    const picture = visuals.create(id, typeof id === 'number');
    let material = null;
    picture.traverse((o) => { material ??= o.material ?? null; });
    visuals.release(picture);
    if (!material) return;
    const look = new THREE.Euler(pitch, yaw, 0, 'YXZ'), r = Math.random;
    for (let i = 0; i < count; i++) {
      const size = 0.1 + r() * 0.1, geometry = new THREE.PlaneGeometry(size, size), uv = geometry.attributes.uv, u = r() * 0.75, v = r() * 0.75;
      for (let k = 0; k < uv.count; k++) uv.setXY(k, u + uv.getX(k) / 4, v + uv.getY(k) / 4);
      const mesh = new THREE.Mesh(geometry, material);
      mesh.name = 'food_crumb';
      mesh.position.set((r() - 0.5) * 0.3, -r() * 0.6 - 0.3, -0.6).applyEuler(look).add(position);
      mesh.position.y += eyeHeight;
      // It always faces whoever looks.
      mesh.onBeforeRender = (_renderer, _scene, camera) => { camera.getWorldQuaternion(mesh.quaternion); mesh.updateMatrixWorld(); };
      this.scene.add(mesh);
      const velocity = new THREE.Vector3((r() - 0.5) * 0.1, r() * 0.1 + 0.1, 0).applyEuler(look);
      velocity.y += 0.05;
      this.crumbs.push({ mesh, velocity: velocity.divideScalar(TICK), life: Math.floor(4 / (r() * 0.9 + 0.1)) * TICK });
    }
  }

  update(dt) {
    for (let i = this.crumbs.length - 1; i >= 0; i--) {
      const crumb = this.crumbs[i], { position } = crumb.mesh;
      crumb.life -= dt;
      if (crumb.life <= 0) { this.remove(crumb); this.crumbs.splice(i, 1); continue; }
      crumb.velocity.y -= 16 * dt;
      crumb.velocity.multiplyScalar(0.98 ** (dt / TICK));
      const drop = crumb.velocity.y * dt, below = this.world?.getVoxel?.(Math.floor(position.x), Math.floor(position.y + drop - 0.03), Math.floor(position.z));
      if (below) { crumb.velocity.set(0, 0, 0); continue; }
      position.addScaledVector(crumb.velocity, dt);
    }
  }

  remove({ mesh }) { mesh.removeFromParent(); mesh.geometry.dispose(); }
  clear() { for (const crumb of this.crumbs.splice(0)) this.remove(crumb); }
}
