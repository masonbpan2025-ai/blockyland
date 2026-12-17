// Blocky Tanks' labels: one 2D canvas over the picture for the names above the tanks, the health bars under tanks
// and damaged shapes, and the "+15 XP" popups. Drawn every frame from the projected positions of the bodies.

import { SURFACE_Y } from './tankRenderer.js';

const FONT = "'Ubuntu', 'Trebuchet MS', 'Segoe UI', Arial, sans-serif";
const lerp = (a, b, t) => a + (b - a) * t;

export function createOverlay(parent) {
  const canvas = document.createElement('canvas');
  canvas.className = 'labels';
  parent.prepend(canvas);
  const g = canvas.getContext('2d');
  const popups = [];
  const at = { x: 0, y: 0 };
  let width = 0, height = 0, dpr = 1;

  function resize(w, h) {
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    if (w === width && h === height && ratio === dpr) return;
    width = w; height = h; dpr = ratio;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    canvas.style.width = `${w}px`; canvas.style.height = `${h}px`;
  }

  /** A popup at a floor point: it rises, swells for a moment and fades. */
  function addPopup(x, z, text, { color = '#ffe14d', big = false } = {}) {
    popups.push({ x, z, text, color, big, age: 0 });
    if (popups.length > 40) popups.shift();
  }

  function outlined(text, x, y, px, fill, stroke = '#2a2a2e') {
    g.font = `800 ${px}px ${FONT}`;
    g.lineWidth = Math.max(3, px * 0.2);
    g.strokeStyle = stroke;
    g.fillStyle = fill;
    g.strokeText(text, x, y);
    g.fillText(text, x, y);
  }

  function bar(cx, y, w, h, fraction, fill) {
    g.fillStyle = 'rgba(40, 42, 46, 0.85)';
    g.beginPath(); g.roundRect(cx - w / 2 - 2, y - 2, w + 4, h + 4, (h + 4) / 2); g.fill();
    g.fillStyle = fill;
    g.beginPath(); g.roundRect(cx - w / 2, y, Math.max(h, w * Math.max(0, Math.min(1, fraction))), h, h / 2); g.fill();
  }

  /**
   * Draw the labels for this frame. `project(x, y, z, out)` maps a world point to canvas pixels; `ppu` is pixels per
   * block on the screen.
   */
  function draw(world, project, { alpha, ppu, showNames, dt }) {
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, width, height);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    const namePx = Math.max(12, Math.min(30, ppu * 0.62));

    for (const s of world.shapes) {
      if (s.hp >= s.maxHp - 0.01) continue;
      const x = lerp(s.px, s.x, alpha), z = lerp(s.pz, s.z, alpha);
      project(x, SURFACE_Y, z + s.r + 0.3, at);
      bar(at.x, at.y, ppu * s.r * 1.9, Math.max(4, ppu * 0.14), s.hp / s.maxHp, '#86e07a');
    }
    for (const t of world.tanks) {
      if (!t.alive) continue;
      const x = lerp(t.px, t.x, alpha), z = lerp(t.pz, t.z, alpha), scale = t.r / 0.82;
      if (t.hp < t.maxHp - 0.5) {
        project(x, SURFACE_Y, z + t.r * 1.25 + 0.2, at);
        bar(at.x, at.y, ppu * t.r * 2.3, Math.max(5, ppu * 0.17), t.hp / t.maxHp, '#86e07a');
      }
      if (showNames) {
        project(x, SURFACE_Y + 2.05 * scale, z, at);
        outlined(t.name, at.x, at.y - namePx * 0.4, namePx, '#ffffff');
        outlined(`Lvl ${t.level}`, at.x, at.y + namePx * 0.42, Math.round(namePx * 0.5), '#e9ecef');
      }
    }
    for (let i = popups.length - 1; i >= 0; i--) {
      const p = popups[i];
      p.age += dt;
      if (p.age > 1.3) { popups.splice(i, 1); continue; }
      project(p.x, SURFACE_Y + 1.2, p.z, at);
      const pop = p.age < 0.15 ? 0.6 + (p.age / 0.15) * 0.55 : p.age < 0.3 ? 1.15 - ((p.age - 0.15) / 0.15) * 0.15 : 1;
      g.globalAlpha = p.age > 0.9 ? Math.max(0, 1 - (p.age - 0.9) / 0.4) : 1;
      outlined(p.text, at.x, at.y - p.age * ppu * 1.6, Math.round(namePx * (p.big ? 1.25 : 1) * pop), p.color);
      g.globalAlpha = 1;
    }
  }

  return { canvas, resize, addPopup, draw, clear() { popups.length = 0; }, dispose() { canvas.remove(); } };
}
