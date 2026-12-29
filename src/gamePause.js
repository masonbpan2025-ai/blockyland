// Pausing. While the pause menu is up, or a window opened from it, the game stands still: nothing in the world moves or
// counts down, and every sound stops where it is and goes on from there afterwards. The picture stays on screen.
//
// Not in a world shared with others, whose game it is too: that goes on, as a Minecraft server does.
export class GamePause {
  constructor(game) {
    this.game = game;
    this.fromMenu = false;
    this.paused = false;
  }

  /** Is the pause menu up, or a window opened from it (saving the map, the packs, sharing)? */
  menuOpen() {
    const { ui } = this.game;
    if (ui?.pauseModal && !ui.pauseModal.classList.contains('hidden')) this.fromMenu = true;
    else if (this.fromMenu && !ui?.isModalOpen?.()) this.fromMenu = false;
    return this.fromMenu;
  }

  /** Call at the start of every frame. True while the game is paused: then the frame only draws. */
  update() {
    const g = this.game, open = this.menuOpen();
    const shared = g.worldSync?.isHosting || g.worldSync?.isJoined || g.modRuntime?.exclusiveSimulation;
    const paused = Boolean(open && !shared && g.worldReady && (g.lifecycle?.phase ?? 'ready') === 'ready');
    if (paused !== this.paused) {
      this.paused = paused;
      g.sounds?.setPaused?.(paused);
      // As Minecraft does, the map being played is saved when the game is paused (savedMapKeeper.js).
      if (paused) void g.savedMaps?.checkpoint?.();
    }
    return paused;
  }
}

/** `setTimeout` for something in the world: a pause holds it back until the game goes on. */
export function gameTimeout(game, fn, ms) {
  const due = () => { if (game?.pause?.paused) setTimeout(due, 50); else fn(); };
  return setTimeout(due, ms);
}

/** The next drawn frame on which the game is not paused, for effects that animate themselves. */
export function nextGameFrame(game, fn) {
  if (typeof requestAnimationFrame === 'undefined') return;
  const frame = () => { if (game?.pause?.paused) requestAnimationFrame(frame); else fn(); };
  requestAnimationFrame(frame);
}
