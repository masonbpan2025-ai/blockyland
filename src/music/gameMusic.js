// The game's music, wired to the game: the director decides, the player plays, the library holds the player's own
// files, and two pause-menu buttons switch it on and off and pick those files.
import { composePiece } from './composer.js';
import { MusicDirector, moodFor } from './musicDirector.js';
import { MusicPlayer } from './musicPlayer.js';
import { MusicLibrary } from './musicLibrary.js';

export const MUSIC_STORAGE_KEY = 'blockyland-music';

const read = storage => { try { return storage?.getItem?.(MUSIC_STORAGE_KEY) ?? null; } catch { return null; } };
const write = (storage, value) => { try { storage?.setItem?.(MUSIC_STORAGE_KEY, value); } catch { /* private mode */ } };

export class GameMusic {
  /**
   * @param {object} game the Game: its sounds (the audio context), worldReady, lifecycle, currentDimension, player
   */
  constructor(game, { storage = globalThis.localStorage, library = new MusicLibrary(), director = new MusicDirector(), player = null } = {}) {
    this.game = game;
    this.storage = storage;
    this.library = library;
    this.director = director;
    this.player = player ?? new MusicPlayer(() => this.audio());
    /** On unless the player switched it off. */
    this.enabled = read(storage) !== 'off';
    this.pending = null; // one of the player's own tracks being decoded
    this.lastTick = null;
    this.buttons = {};
    this.libraryReady = this.library.load().then(() => this.refreshButtons());
  }

  /** The game's audio context and the node music goes into (under the master volume), made if need be. */
  audio() {
    const sounds = this.game?.sounds;
    if (!sounds) return null;
    sounds.ensureContext?.();
    if (!sounds.ctx) return null;
    return { ctx: sounds.ctx, output: sounds.masterGain ?? sounds.ctx.destination };
  }

  /** A world is open and being played: not loading, not the title screen, not a mod game that brings its own sound. */
  inWorld() {
    const g = this.game ?? {};
    const phase = g.lifecycle?.phase ?? (g.worldReady ? 'ready' : 'idle');
    return Boolean(g.worldReady && phase === 'ready' && !g.modRuntime?.exclusiveSimulation && !g.creditsRolling);
  }

  /** The director's view of the game now. */
  state() {
    const g = this.game ?? {};
    return {
      inWorld: this.inWorld(),
      enabled: this.enabled && g.sounds?.soundEnabled !== false,
      mood: moodFor({ dimension: g.currentDimension, gamemode: g.player?.gamemode }),
      playing: this.player.playing || Boolean(this.pending),
      ownTracks: this.library.count,
    };
  }

  /** Call every frame with performance.now(). */
  tick(nowMs) {
    const dt = this.lastTick == null ? 0 : Math.min(1, Math.max(0, (nowMs - this.lastTick) / 1000));
    this.lastTick = nowMs;
    this.update(dt);
  }

  update(dt) {
    for (const action of this.director.update(dt, this.state())) {
      if (action.type === 'stop') {
        this.pending = null;
        this.player.stop(action.fade);
      } else if (action.type === 'play') {
        this.start(action);
      }
    }
    this.player.pump();
  }

  start(action) {
    if (action.track == null) {
      this.player.playPiece(composePiece(action.seed, action.mood));
      return;
    }
    const audio = this.audio();
    if (!audio) return;
    const token = { track: action.track };
    this.pending = token;
    this.library.decode(action.track, audio.ctx)
      .then(buffer => {
        if (this.pending !== token) return; // stopped or replaced while it decoded
        this.pending = null;
        if (buffer) this.player.playBuffer(buffer, { title: this.library.tracks[action.track]?.title });
      })
      .catch(() => { if (this.pending === token) this.pending = null; });
  }

  setEnabled(on) {
    this.enabled = Boolean(on);
    write(this.storage, this.enabled ? 'on' : 'off');
    this.refreshButtons();
  }

  /** The player picked music files: they play from now on, the first of them soon. */
  async useFiles(files) {
    const kept = await this.library.replace(files);
    if (kept) {
      this.pending = null;
      this.player.stop(1.5);
      this.director.restartSoon();
    }
    this.refreshButtons();
    return kept;
  }

  /** Back to the game's own pieces. */
  async forgetFiles() {
    await this.library.clear();
    if (this.player.kind === 'file' || this.pending) {
      this.pending = null;
      this.player.stop(1.5);
      this.director.restartSoon();
    }
    this.refreshButtons();
  }

  /** The pause menu's music buttons: on/off, add your own music, and back to the game's music. */
  bindButtons({ toggle = null, files = null, input = null, clear = null } = {}) {
    this.buttons = { toggle, files, input, clear };
    if (toggle) toggle.onclick = () => this.setEnabled(!this.enabled);
    if (files && input) {
      files.onclick = () => input.click();
      input.onchange = async () => {
        await this.useFiles(input.files);
        input.value = '';
      };
    }
    if (clear) clear.onclick = () => this.forgetFiles();
    this.refreshButtons();
  }

  refreshButtons() {
    const { toggle, files, clear } = this.buttons ?? {};
    if (toggle) {
      toggle.textContent = `Music: ${this.enabled ? 'ON' : 'OFF'}`;
      toggle.setAttribute?.('aria-pressed', String(this.enabled));
    }
    const count = this.library.count;
    if (files) files.textContent = count ? `🎵 Your Music: ${count} track${count === 1 ? '' : 's'}` : '🎵 Add Your Own Music';
    if (clear) clear.classList?.[count ? 'remove' : 'add']('hidden');
  }
}
