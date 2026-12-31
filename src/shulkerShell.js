// The shulker's shell. It opens and closes by turns, 5 seconds each, for as long as the shulker lives. Closed, every hit
// it takes, of any kind, does 4 less damage, and it does not shoot (as in Java, where it opens to shoot). A shulker never
// moves: no hit, push or shove shifts it, and only its head turns to look. It does come down when the block under it goes.

export const SHELL_SECONDS = 5;
export const SHELL_PROTECTION = 4;
/** The lid shut, over its hinge at half a block: it comes down round the base, a block high in all. */
export const LID_SHUT = 0.125;
/** Seconds the lid takes to go up or down. */
const LID_SECONDS = 0.4;
/** Farther than this in one step is not a push but a teleport, and the shulker's new place. */
const MOVED = 0.9;

export const isShellClosed = (mob) => mob?.type === 'shulker' && mob.shellOpen === false;

/** May it shoot: only with its lid all the way up, not while it is still opening or on its way down. */
export const canShulkerShoot = (mob) => mob?.type !== 'shulker' || (mob.shellOpen !== false && (mob.shellLift ?? 0) >= 1);

/** What a hit of `amount` does to it now. */
export const shulkerDamage = (mob, amount) => (isShellClosed(mob) ? Math.max(0, amount - SHELL_PROTECTION) : amount);

/** Put it back where it stands, whatever pushed it. */
export function holdShulker(mob) {
  const p = mob.mesh.position, at = mob.shellAt;
  if (!at || Math.hypot(p.x - at.x, p.z - at.z) > MOVED || p.y - at.y > MOVED) mob.shellAt = { x: p.x, y: p.y, z: p.z };
  else { p.x = at.x; p.z = at.z; if (p.y > at.y) p.y = at.y; else at.y = p.y; }
  mob.knockback = null;
  mob.velocity.x = mob.velocity.z = 0;
  mob.velocity.y = Math.min(0, mob.velocity.y);
}

/** One step: the shell's clock, its lid, and staying put. */
export function updateShulkerShell(mob, dt) {
  mob.shellOpen ??= true;
  mob.shellTimer = (mob.shellTimer ?? 0) + dt;
  while (mob.shellTimer >= SHELL_SECONDS - 1e-6) { mob.shellTimer -= SHELL_SECONDS; mob.shellOpen = !mob.shellOpen; }
  const step = dt / LID_SECONDS, lift = mob.shellLift ?? 0;
  mob.shellLift = mob.shellOpen ? Math.min(1, lift + step) : Math.max(0, lift - step);
  // Java's lid: half a block up, and three quarters of a turn on the way.
  if (mob.lidMesh) { mob.lidMesh.position.y = LID_SHUT + 0.5 * mob.shellLift; mob.lidMesh.rotation.y = mob.shellLift * Math.PI * 1.5; }
  mob.mesh.rotation.y = 0;
  if (mob.innerHead) { mob.innerHead.rotation.y = mob.yaw; mob.innerHead.position.y = 0.45 + 0.3 * mob.shellLift; }
  holdShulker(mob);
}
