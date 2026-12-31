// Blocky Snake's view: the engine mounts it through api.registerGame (index.js) when the Blocky Snake world opens,
// calls update(dt) and render() every frame while it is the exclusive simulation, and dispose() when the world
// closes. It joins the four parts: the rules (server/game.js over logic/), the picture (snakeRenderer.js), the
// interface (snakeUI.js) and the sounds (snakeAudio.js). Every listener is bound to one AbortController.

import { createGame, BOARD_SIZES, SPEEDS } from '../server/game.js';
import { createSnakeRenderer } from './snakeRenderer.js';
import { createSnakeUI } from './snakeUI.js';
import { createSnakeAudio } from './snakeAudio.js';
import { VIEWS, VIEW_LABELS, nextView, steerFor, headingOf } from './cameraRig.js';

const STORE = { best: 'blocky_snake:bestScore', settings: 'blocky_snake:settings' };
const STEER = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' };
/** The base game's own HUD, hidden while the mod plays and put back after. */
// A stylesheet with !important, because the player code writes the crosshair's inline display on its own.
const BASE_HUD = '#hud,#effect-hud,#status-bars,#hotbar,#crosshair,#chat-messages,#debug-screen,#debug-screen-right,#offhand-hud-slot';
const MENU_DELAY = { over: 0.9, won: 1.6 };

function read(key, fallback) {
  try { const raw = localStorage.getItem(key); return raw === null ? fallback : JSON.parse(raw); } catch { return fallback; }
}
function write(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; }
}

export function createSnakeView(api) {
  const game = api.game;
  const abort = new AbortController(), signal = abort.signal;
  const container = document.createElement('div');
  container.dataset.gameMod = 'blocky_snake';
  document.body.append(container);
  const root = container.attachShadow({ mode: 'open' });

  if (document.pointerLockElement) document.exitPointerLock();
  if (game?.player) api.extend(game.player, { controlsDisabled: true });
  const hideHud = document.createElement('style');
  hideHud.dataset.gameMod = 'blocky_snake';
  hideHud.textContent = `${BASE_HUD.split(',').join(', ')} { display: none !important; }`;
  document.head.append(hideHud);

  // Settings and the best score, kept in this browser.
  const stored = read(STORE.settings, {}) ?? {};
  const settings = {
    speed: SPEEDS[stored.speed] ? stored.speed : 'normal',
    size: BOARD_SIZES[stored.size] ? stored.size : 'standard',
    volume: Number.isFinite(stored.volume) ? Math.max(0, Math.min(1, stored.volume)) : 0.7,
    muted: stored.muted === true,
    view: VIEWS.includes(stored.view) ? stored.view : 'top',
  };
  let best = Math.max(0, Math.floor(Number(read(STORE.best, 0)) || 0));
  let bestAtStart = best;

  const logic = createGame({ size: settings.size, speed: settings.speed, seed: (Math.random() * 2 ** 31) >>> 0 });
  const audio = createSnakeAudio({ volume: settings.volume, muted: settings.muted });
  const renderer = createSnakeRenderer(game);
  let state = logic.snapshot();
  renderer.buildArena(state.width, state.height);
  renderer.setView(settings.view);

  let time = 0, menuAt = null, menuMode = 'start', disposed = false;
  const ui = createSnakeUI(root, { onAction: act, signal });
  renderer.setPadding(ui.padding());

  function saveSettings() { if (!write(STORE.settings, settings)) ui.toast('Browser storage is off: settings last for this visit.'); }
  function syncSettings() { ui.setSettings({ ...settings, width: state.width, height: state.height }); ui.setMuted(settings.muted); ui.setView(settings.view); }

  /** Top, behind the head, or from the head (cameraRig.js). Kept with the other settings. */
  function setView(next, { announce = false } = {}) {
    if (!VIEWS.includes(next)) return;
    settings.view = renderer.setView(next);
    ui.setView(settings.view);
    saveSettings();
    if (announce) ui.toast(`View: ${VIEW_LABELS[settings.view]}`, 1200);
  }

  function play() {
    audio.unlock(); audio.click();
    bestAtStart = best;
    logic.input(0, { type: 'button', id: 'start' });
    handleEvents();
    state = logic.snapshot();
    menuAt = null;
    ui.hideMenu();
    ui.setPaused(false);
    ui.setScore(0, best);
  }

  function setAgent(on) {
    logic.input(0, { type: 'button', id: 'agent', on });
    state = logic.snapshot();
    ui.setAgent(state.agent);
    ui.toast(state.agent ? 'Agent Terminal online: the AI Agent is playing' : 'Agent Terminal idle: you have control');
  }

  function act(action, value) {
    audio.unlock();
    switch (action) {
      case 'play': play(); break;
      case 'settings': audio.click(); ui.showSettings(true); break;
      case 'settings-done': audio.click(); ui.showSettings(false); break;
      case 'agent': {
        audio.click();
        const on = !state.agent;
        setAgent(on);
        // From the menu, switching the agent on starts a game for it to play.
        if (on && ui.menuOpen && !ui.settingsOpen) play();
        break;
      }
      case 'pause': audio.click(); togglePause(); break;
      case 'mute': settings.muted = audio.toggleMuted(); ui.setMuted(settings.muted); saveSettings(); audio.click(); break;
      case 'sound': settings.muted = audio.setMuted(!value); ui.setMuted(settings.muted); saveSettings(); audio.click(); break;
      case 'volume': settings.volume = audio.setVolume(value); saveSettings(); break;
      case 'speed': if (SPEEDS[value]) { settings.speed = value; logic.input(0, { type: 'settings', speed: value }); state = logic.snapshot(); saveSettings(); syncSettings(); audio.click(); } break;
      case 'size': if (BOARD_SIZES[value] && value !== settings.size) { settings.size = value; logic.input(0, { type: 'settings', size: value }); handleEvents(); state = logic.snapshot(); saveSettings(); syncSettings(); audio.click(); } break;
      case 'view': if (value !== settings.view) { setView(value); audio.click(); } break;
      case 'view-next': audio.click(); setView(nextView(settings.view), { announce: true }); break;
      case 'fullscreen': {
        audio.click();
        if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
        else document.documentElement.requestFullscreen?.().catch(() => ui.toast('Fullscreen is not available here'));
        break;
      }
      case 'close': audio.click(); leave(); break;
      default: break;
    }
  }

  function togglePause() {
    if (state.phase !== 'playing' && state.phase !== 'paused') return;
    logic.input(0, { type: 'button', id: 'pause' });
    state = logic.snapshot();
    ui.setPaused(state.phase === 'paused');
  }

  function leave() {
    const title = document.getElementById('btn-title-screen');
    if (title) title.click();
    else { api.loader?.closeWorld?.(); location.assign('/'); }
  }

  /** React to what the rules report: sounds, particles, the score, the end of a run. */
  function handleEvents() {
    for (const event of logic.drainEvents()) {
      renderer.onEvent(event, time, logic.snapshot());
      switch (event.type) {
        case 'turn': audio.turn(); break;
        case 'eat': {
          audio.eat();
          const score = logic.snapshot().score;
          if (score > best) { best = score; write(STORE.best, best); }
          ui.setScore(score, best);
          break;
        }
        case 'die': audio.gameOver(); menuAt = time + MENU_DELAY.over; menuMode = 'over'; break;
        case 'win': audio.win(); menuAt = time + MENU_DELAY.won; menuMode = 'won'; break;
        case 'agent': ui.setAgent(event.on); if (!event.on) ui.toast('Agent Terminal idle: you have control'); break;
        case 'board': renderer.buildArena(logic.snapshot().width, logic.snapshot().height); break;
        default: break;
      }
    }
  }

  // --- keys: the mod's while it is open, so the base game's shortcuts stay quiet ---------------------------
  function onKey(event) {
    if (event.ctrlKey || event.metaKey || event.altKey || /^F\d{1,2}$/.test(event.key)) return;
    event.stopImmediatePropagation();
    if (event.type !== 'keydown') return;
    const code = event.code, focused = root.activeElement;
    const onControl = focused && /^(BUTTON|INPUT)$/.test(focused.tagName);
    if (code === 'Tab') return; // focus moves through the menu as usual
    if (STEER[code]) {
      if (onControl && ui.menuOpen && focused.tagName === 'INPUT') return; // the volume slider
      event.preventDefault();
      if (event.repeat || ui.menuOpen) return;
      if (state.phase === 'ready' || state.phase === 'playing') {
        // In the top view a key names a direction; behind or inside the head it turns from the heading.
        const dir = steerFor(settings.view, STEER[code], headingOf(state));
        if (!dir) return;
        audio.unlock();
        logic.input(0, { type: 'turn', dir });
        handleEvents();
        state = logic.snapshot();
      }
      return;
    }
    if (event.repeat) { if (code === 'Space') event.preventDefault(); return; }
    if (code === 'KeyM') { act('mute'); return; }
    if (code === 'KeyV') { act('view-next'); return; }
    if (ui.menuOpen) {
      if (code === 'Escape' && ui.settingsOpen) { event.preventDefault(); act('settings-done'); return; }
      // Enter and Space press the focused button on their own; with nothing focused they press Play.
      if ((code === 'Enter' || code === 'Space') && !onControl) { event.preventDefault(); if (menuAt === null) play(); }
      return;
    }
    if (code === 'Space' || code === 'Escape' || code === 'KeyP' || code === 'Enter') {
      event.preventDefault();
      if (state.phase === 'ready') {
        if (code === 'Escape') { ui.showMenu('start'); return; }
        audio.unlock(); logic.input(0, { type: 'button', id: 'go' }); state = logic.snapshot();
        return;
      }
      if (code === 'Enter' && state.phase !== 'paused') return;
      togglePause();
    }
  }
  for (const type of ['keydown', 'keyup', 'keypress']) window.addEventListener(type, onKey, { capture: true, signal });
  const blur = () => { if (state.phase === 'playing') togglePause(); };
  window.addEventListener('blur', blur, { signal });
  document.addEventListener('visibilitychange', () => { if (document.hidden) blur(); }, { signal });

  ui.setScore(0, best);
  ui.setAgent(false);
  syncSettings();
  ui.showMenu('start');

  function update(dt) {
    if (disposed) return;
    const step = Math.min(Math.max(dt, 0), 0.1);
    time += step;
    if (!ui.menuOpen) logic.update(step);
    handleEvents();
    state = logic.snapshot();
    if (menuAt !== null && time >= menuAt) {
      menuAt = null;
      ui.setScore(state.score, best);
      ui.showMenu(menuMode, { newBest: menuMode === 'over' && state.score > bestAtStart });
    }
    ui.setReady(!ui.menuOpen && state.phase === 'ready');
    renderer.update(state, time, step);
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    abort.abort();
    ui.dispose();
    renderer.dispose();
    audio.dispose();
    container.remove();
    hideHud.remove();
  }
  api.onDispose(dispose);

  return {
    exclusiveSimulation: true,
    session: null,
    camera: renderer.camera,
    update,
    render() { if (!disposed) renderer.render(ui.previewRect(), time); },
    isModalOpen: () => ui.menuOpen || state.phase !== 'playing',
    dispose,
    get state() { return state; },
    /** For tests and the Agent Control bridge: the rules' own handle. */
    get game() { return logic; },
  };
}
