// Blocky Snake's interface: the start / game-over card (no Daily Challenge), its settings panel, and the in-game
// HUD. It owns no game state: it shows what it is told and reports what is pressed through `onAction`.

import css from './style.css?raw';
import { ICONS, pixelText } from './icons.js';
import { VIEW_LABELS } from './cameraRig.js';

const SPEED_LABELS = { slow: 'Slow', normal: 'Normal', fast: 'Fast' };
const SIZE_LABELS = { small: 'Small', standard: 'Standard', large: 'Large' };
/** Room the HUD bars take at the top and bottom of the window, which the camera keeps the arena out of. */
export const HUD_PADDING = Object.freeze({ top: 64, bottom: 62, left: 12, right: 12 });

const ico = (name, cls = '') => `<span class="ico ${cls}">${ICONS[name]}</span>`;

/** The bottom-left hint and the waiting note, for the way the keys steer in each view. */
const HINTS = {
  top: { steer: 'Press WASD / Arrows to steer', start: 'Press an arrow key or WASD to start' },
  turn: { steer: 'A / D or ← / → to turn &bull; V to change view', start: 'Press W or ↑ to start' },
};

export function createSnakeUI(root, { onAction, signal, sizes = SIZE_LABELS, speeds = SPEED_LABELS, views = VIEW_LABELS }) {
  root.innerHTML = `<style>${css}</style>
  <section class="menu" role="dialog" aria-modal="true" aria-labelledby="bs-title">
    <div class="card-wrap"><div class="card">
      <header class="card-head">
        <div class="head-left">
          <button class="icon-btn" data-action="fullscreen" title="Fullscreen" aria-label="Fullscreen">${ico('fullscreen')}</button>
          <button class="icon-btn" data-action="mute" title="Sound on / off (M)" aria-label="Sound on" data-sound>${ico('soundOn')}</button>
        </div>
        <h1 class="logo" id="bs-title" aria-label="Blocky Snake">
          <span class="w1" aria-hidden="true">${pixelText('BLOCKY', 'steel')}</span><span class="w2" aria-hidden="true">${pixelText('SNAKE', 'gold')}</span>
          <span class="ico head">${ICONS.snakeHead}</span>
        </h1>
        <div class="head-right"><button class="icon-btn" data-action="close" title="Leave Blocky Snake" aria-label="Close">${ico('close')}</button></div>
      </header>
      <div class="status" hidden></div>
      <div class="menu-main">
        <div class="stats">
          <div class="stat" title="Score">${ico('apple')}<b data-score>0</b></div>
          <div class="preview-hole" aria-label="Preview: the snake and an apple on the grass"><div class="preview-label"></div></div>
          <div class="stat" title="Best score">${ico('trophy')}<b data-best>0</b></div>
        </div>
        <div class="actions"><div class="actions-inner">
          <button class="btn play" data-action="play">${ico('play')}<span class="label">Play</span></button>
          <button class="btn small" data-action="settings">${ico('gear')}<span class="label">Settings</span></button>
          <button class="btn small" data-action="agent" aria-pressed="false" data-agent-button>${ico('robot')}<span class="label">AI Agent</span></button>
        </div></div>
      </div>
      <div class="settings" hidden>
        <h2>Settings</h2>
        <div class="row"><span>Game Speed</span><div class="seg" role="group" aria-label="Game speed">${Object.entries(speeds).map(([id, label]) => `<button data-speed="${id}" aria-pressed="false">${label}</button>`).join('')}</div></div>
        <div class="row"><span>Board Size</span><div class="seg" role="group" aria-label="Board size">${Object.entries(sizes).map(([id, label]) => `<button data-size="${id}" aria-pressed="false">${label}</button>`).join('')}</div></div>
        <div class="row"><span>Camera</span><div class="seg" role="group" aria-label="Camera view">${Object.entries(views).map(([id, label]) => `<button data-view="${id}" aria-pressed="false">${label}</button>`).join('')}</div></div>
        <div class="row"><span>Sound</span><div class="seg" role="group" aria-label="Sound effects"><button data-sound-set="on" aria-pressed="true">On</button><button data-sound-set="off" aria-pressed="false">Off</button></div></div>
        <div class="row"><span>Volume</span><label class="volume">${ico('soundOn', 'vol-ico')}<input type="range" min="0" max="100" step="5" value="70" aria-label="Volume" data-volume></label></div>
        <p class="note" data-board-note></p>
        <button class="btn small" data-action="settings-done">Done</button>
      </div>
    </div></div>
  </section>
  <section class="hud" hidden>
    <div class="hud-tl pill" aria-label="Score and best">${ico('apple')}<b data-score>0</b><span class="sep"></span>${ico('trophy')}<b data-best>0</b></div>
    <div class="hud-tr">
      <button class="hud-btn" data-action="view-next" title="Change view (V)" aria-label="Change view" data-view-button>${ico('camera')}</button>
      <button class="hud-btn" data-action="pause" title="Pause (Space / Esc)" aria-label="Pause" data-pause>${ico('pause')}</button>
      <button class="hud-btn" data-action="mute" title="Sound on / off (M)" aria-label="Sound on" data-sound>${ico('soundOn')}</button>
    </div>
    <div class="hud-bl pill"><span data-hint>Press WASD / Arrows to steer</span> &bull; Blockyland Snake Mod</div>
    <button class="hud-br pill" data-action="agent" aria-pressed="false" title="Let the AI Agent play (or take over again with any steering key)">${ico('robot')}<span class="label">Agent Terminal:</span> <span class="state" data-agent-state>Idle</span></button>
    <div class="note-center" data-paused hidden><b>PAUSED</b><span>Space / Esc to resume</span></div>
    <div class="note-center note-bottom" data-ready hidden><span data-ready-text>Press an arrow key or WASD to start</span></div>
  </section>
  <div class="toast" role="status" aria-live="polite"></div>`;

  const $ = s => root.querySelector(s), $$ = s => [...root.querySelectorAll(s)];
  const menu = $('.menu'), card = $('.card'), hud = $('.hud'), main = $('.menu-main'), settings = $('.settings'), status = $('.status');
  const hole = $('.preview-hole'), toastEl = $('.toast');
  let toastTimer = 0, settingsOpen = false;

  root.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || !root.contains(button)) return;
    if (button.dataset.speed) return onAction('speed', button.dataset.speed);
    if (button.dataset.size) return onAction('size', button.dataset.size);
    if (button.dataset.soundSet) return onAction('sound', button.dataset.soundSet === 'on');
    if (button.dataset.view) return onAction('view', button.dataset.view);
    if (button.dataset.action) onAction(button.dataset.action);
  }, { signal });
  root.addEventListener('input', event => {
    if (event.target.matches?.('[data-volume]')) onAction('volume', Number(event.target.value) / 100);
  }, { signal });

  const api = {
    get menuOpen() { return !menu.hidden; },
    get settingsOpen() { return settingsOpen; },
    showMenu(mode = 'start', { newBest = false } = {}) {
      menu.hidden = false; hud.hidden = true;
      status.hidden = mode === 'start';
      status.className = `status${mode === 'won' ? ' win' : newBest ? ' best' : ''}`;
      status.textContent = mode === 'won' ? 'YOU WIN!' : mode === 'over' ? (newBest ? 'GAME OVER · NEW BEST!' : 'GAME OVER') : '';
      $('.btn.play .label').textContent = mode === 'start' ? 'Play' : 'Play Again';
      api.showSettings(false);
      requestAnimationFrame(() => $('.btn.play')?.focus({ preventScroll: true }));
    },
    hideMenu() { menu.hidden = true; hud.hidden = false; api.showSettings(false); root.activeElement?.blur?.(); },
    showSettings(open) {
      settingsOpen = Boolean(open);
      settings.hidden = !settingsOpen; main.hidden = settingsOpen; card.classList.toggle('solid', settingsOpen);
      if (settingsOpen) requestAnimationFrame(() => settings.querySelector('[aria-pressed="true"]')?.focus({ preventScroll: true }));
    },
    setScore(score, best) {
      for (const el of $$('[data-score]')) el.textContent = String(score);
      for (const el of $$('[data-best]')) el.textContent = String(best);
    },
    setPaused(paused) {
      $('[data-paused]').hidden = !paused;
      const button = $('[data-pause]');
      button.innerHTML = ico(paused ? 'play' : 'pause');
      button.setAttribute('aria-label', paused ? 'Resume' : 'Pause');
      button.title = paused ? 'Resume (Space / Esc)' : 'Pause (Space / Esc)';
    },
    setReady(ready) { $('[data-ready]').hidden = !ready; },
    setAgent(on) {
      for (const el of $$('[data-action="agent"]')) el.setAttribute('aria-pressed', String(on));
      $('[data-agent-state]').textContent = on ? 'Online' : 'Idle';
      $('[data-agent-button] .label').textContent = on ? 'AI Agent: On' : 'AI Agent';
    },
    setMuted(muted) {
      for (const el of $$('[data-sound]')) { el.innerHTML = ico(muted ? 'soundOff' : 'soundOn'); el.setAttribute('aria-label', muted ? 'Sound off' : 'Sound on'); }
      for (const el of $$('[data-sound-set]')) el.setAttribute('aria-pressed', String((el.dataset.soundSet === 'on') !== muted));
    },
    setSettings({ speed, size, volume, width, height }) {
      for (const el of $$('[data-speed]')) el.setAttribute('aria-pressed', String(el.dataset.speed === speed));
      for (const el of $$('[data-size]')) el.setAttribute('aria-pressed', String(el.dataset.size === size));
      if (Number.isFinite(volume)) $('[data-volume]').value = String(Math.round(volume * 100));
      if (width && height) {
        $('[data-board-note]').textContent = `${width} × ${height} tiles · best score is kept across sizes`;
        $('.preview-label').textContent = `${width} × ${height} · ${speeds[speed] ?? ''}`;
      }
    },
    /** Show which view is on, and how the keys steer in it. */
    setView(view) {
      for (const el of $$('[data-view]')) el.setAttribute('aria-pressed', String(el.dataset.view === view));
      const hint = HINTS[view === 'top' ? 'top' : 'turn'];
      $('[data-hint]').innerHTML = hint.steer;
      $('[data-ready-text]').textContent = hint.start;
      const button = $('[data-view-button]');
      button.title = `View: ${views[view] ?? view} (V to change)`;
      button.setAttribute('aria-label', `View: ${views[view] ?? view}. Change view`);
    },
    toast(message, ms = 1800) {
      toastEl.textContent = message; toastEl.classList.add('show');
      clearTimeout(toastTimer); toastTimer = setTimeout(() => toastEl.classList.remove('show'), ms);
    },
    /** The 3D preview's window on screen, or null when it is not showing. */
    previewRect() {
      if (menu.hidden || settingsOpen) return null;
      const r = hole.getBoundingClientRect();
      return r.width > 0 && r.height > 0 ? r : null;
    },
    padding() { return { ...HUD_PADDING }; },
    dispose() { clearTimeout(toastTimer); },
  };
  return api;
}
