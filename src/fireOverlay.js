// What a burning player sees, as in Java: in first person, two big fire pictures over the lower part of the screen,
// one from each side, flickering; in third person (F5) and to everyone else, flames round the body (burningFlames.js).
// Both go when the fire goes out.
import { FIRE_TEXTURE_URL } from './burningFlames.js';

/**
 * Which fire the player's own view shows: 'screen' (the first-person overlay), 'body' (flames on the model, seen in
 * third person), or 'none' (not burning, or dead).
 */
export function fireView(player) {
  if (!player || player.isDead) return 'none';
  if (!(player.isOnFire || player.fireTicks > 0)) return 'none';
  return player.perspective === 0 && !player.isDungeonMode ? 'screen' : 'body';
}

/** The two fire pictures: where each stands at the bottom of the screen and how it leans in toward the middle. */
export const OVERLAY_FLAMES = Object.freeze([
  Object.freeze({ side: 'left', turn: 18 }),
  Object.freeze({ side: 'right', turn: -18 }),
]);

/** The CSS transform of one picture at a moment: its lean, a mirror that flips on a beat, a flicker in height. */
export function flameTransform(index, time) {
  const flame = OVERLAY_FLAMES[index];
  const beat = Math.floor(time * 10 + index * 3);
  const mirror = (index === 1 ? -1 : 1) * (beat % 2 ? -1 : 1);
  const stretch = 1 + Math.sin(time * 17 + index * 2.1) * 0.05;
  return `perspective(900px) rotateY(${flame.turn}deg) scaleX(${mirror}) scaleY(${stretch.toFixed(3)})`;
}

/** The first-person fire overlay: built the first time the player burns, shown only while `update` is told to. */
export class FireOverlay {
  constructor(doc = globalThis.document) {
    this.doc = doc;
    this.root = null;
    this.flames = [];
    this.time = 0;
    this.shown = false;
  }

  build() {
    const doc = this.doc;
    if (this.root || !doc?.createElement) return this.root;
    const root = doc.createElement('div');
    root.className = 'fire-overlay';
    root.setAttribute?.('aria-hidden', 'true');
    // Over the world and the water tint (z-index 5), under the crosshair (10) and the hotbar and hearts (20).
    Object.assign(root.style, { position: 'fixed', inset: '0', pointerEvents: 'none', zIndex: '6', overflow: 'hidden', display: 'none' });
    for (const flame of OVERLAY_FLAMES) {
      const el = doc.createElement('div');
      el.className = `fire-overlay-flame fire-overlay-${flame.side}`;
      Object.assign(el.style, {
        position: 'absolute', bottom: '-16vh', [flame.side]: '-8vw', width: '64vw', height: '70vh',
        backgroundImage: `url("${FIRE_TEXTURE_URL}")`, backgroundSize: '100% 100%', backgroundRepeat: 'no-repeat',
        imageRendering: 'pixelated', opacity: '0.92', transformOrigin: '50% 100%',
      });
      root.appendChild(el);
      this.flames.push(el);
    }
    (doc.body ?? doc.documentElement)?.appendChild?.(root);
    this.root = root;
    return root;
  }

  /** Show the fire (and move it on by `dt`) or hide it. */
  update(dt, show) {
    this.shown = Boolean(show);
    if (!this.shown) {
      if (this.root) this.root.style.display = 'none';
      this.time = 0;
      return;
    }
    if (!this.build()) return;
    this.root.style.display = 'block';
    this.time += Math.max(0, dt || 0);
    this.flames.forEach((el, i) => { el.style.transform = flameTransform(i, this.time); });
  }
}
