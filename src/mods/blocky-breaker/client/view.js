// Blocky Breaker's view: the engine mounts it through api.registerGame (index.js) when the world opens, calls
// update(dt) and render() every frame, and dispose() when the world closes. It joins the rules (server/game.js), the
// picture (renderer.js, scene.js), the page (ui.js) and the sounds (audio.js).

import { createGame } from '../server/game.js';
import { PADDLES, POWERS } from '../logic/blocks.js';
import { STAGES } from '../logic/stages.js';
import { createBreakerRenderer } from './renderer.js';
import { createBreakerUI, hudMargin } from './ui.js';
import { createBreakerAudio } from './audio.js';

const STORE = 'blocky_breaker:save';
const LEFT = new Set(['ArrowLeft', 'KeyA']), RIGHT = new Set(['ArrowRight', 'KeyD']);
/** From the end of a run to its card, so the last blast is seen. */
const CARD_DELAY = { over: 1.1, won: 2.8 };

function readSave() {
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(STORE)); } catch { /* no storage, or not ours: start afresh */ }
  const whole = (value, max) => (Number.isFinite(value) ? Math.max(0, Math.min(max, Math.floor(value))) : 0);
  const unlocked = whole(saved?.unlocked, STAGES.length - 1);
  return {
    best: whole(saved?.best, Number.MAX_SAFE_INTEGER), unlocked, stage: whole(saved?.stage, unlocked),
    paddle: Object.hasOwn(PADDLES, saved?.paddle ?? '') ? saved.paddle : 'diamond',
    muted: saved?.muted === true,
    volume: Number.isFinite(saved?.volume) ? Math.max(0, Math.min(1, saved.volume)) : 0.7,
  };
}

export function createBreakerView(api) {
  const abort = new AbortController(), { signal } = abort;
  const container = document.createElement('div');
  container.dataset.gameMod = 'blocky_breaker';
  document.body.append(container);
  const root = container.attachShadow({ mode: 'open' });
  if (document.pointerLockElement) document.exitPointerLock();
  if (api.game?.player) api.extend(api.game.player, { controlsDisabled: true });

  const save = readSave();
  const store = () => { try { localStorage.setItem(STORE, JSON.stringify(save)); } catch { /* kept for this visit only */ } };
  const calm = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;
  const ui = createBreakerUI(root, { onAction: act, signal });
  const audio = createBreakerAudio({ volume: save.volume, muted: save.muted });
  const randomSeed = () => Math.floor(Math.random() * 2 ** 31);

  // Behind the menu the autopilot plays; the player's game is another one.
  const demo = createGame({ seed: randomSeed(), autopilot: true });
  const game = createGame({ seed: randomSeed(), paddle: save.paddle });
  let mode = 'menu', time = 0, cardIn = null, newBest = false, disposed = false;
  let renderer = null;
  function dispose() {
    if (disposed) return;
    disposed = true;
    abort.abort();
    ui.dispose();
    audio.dispose();
    renderer?.dispose();
    container.remove();
  }
  api.onDispose(dispose);
  renderer = createBreakerRenderer(ui.canvas, { calm, margin: hudMargin });
  const { picture } = renderer;

  const press = (id, more) => game.input(0, { type: 'button', id, ...more });
  const shownGame = () => (mode === 'menu' ? demo : game);
  const refresh = () => ui.showChoices(save);

  function startDemo() {
    demo.input(0, { type: 'paddle', name: save.paddle });
    demo.input(0, { type: 'button', id: 'start', stage: save.stage });
    demo.drainEvents();
  }

  function toMenu() {
    press('menu');
    game.drainEvents();
    mode = 'menu';
    cardIn = null;
    picture.reset();
    startDemo();
    refresh();
    ui.show('menu');
  }

  function play(stage) {
    game.input(0, { type: 'paddle', name: save.paddle });
    game.drainEvents();
    press('start', { stage });
    mode = 'game';
    cardIn = null;
    newBest = false;
    picture.reset();
    ui.show('game');
  }

  function setPaused(on) {
    if (mode !== 'game' || !press(on ? 'pause' : 'resume')) return;
    held.clear();
    ui.show(on ? 'paused' : 'game', `Stage ${game.state.stage + 1}: ${STAGES[game.state.stage].name}`);
  }

  function leave() {
    const title = document.getElementById('btn-title-screen');
    if (title) title.click();
    else { api.loader?.closeWorld?.(); location.assign('/'); }
  }

  function act(action, value) {
    audio.unlock();
    if (action !== 'volume') audio.play({ type: 'click' });
    switch (action) {
      case 'play': play(save.stage); break;
      case 'retry': play(game.state.stage); break;
      case 'restart': play(0); break;
      case 'stage': save.stage = Math.min(save.unlocked, Number(value) || 0); store(); refresh(); picture.reset(); startDemo(); break;
      case 'paddle': if (Object.hasOwn(PADDLES, value)) { save.paddle = value; store(); refresh(); demo.input(0, { type: 'paddle', name: value }); } break;
      case 'mute': save.muted = audio.setMuted(!save.muted); store(); refresh(); break;
      case 'volume': save.volume = audio.setVolume(value); store(); break;
      case 'pause': setPaused(true); break;
      case 'resume': setPaused(false); break;
      case 'menu': toMenu(); break;
      case 'exit': leave(); break;
      default: break;
    }
  }

  /** What the rules report: pieces and sparks for both games; sounds, points and cards for the player's. */
  function handle(event) {
    picture.onEvent(event);
    if (mode === 'menu') return;
    audio.play(event);
    switch (event.type) {
      case 'break': ui.popup(picture.toPage(event.x, event.y), `+${event.points}`, event.points >= 500); break;
      case 'power': ui.banner(POWERS[event.power].label); break;
      case 'stage': ui.banner(`Stage ${event.stage + 1}`, STAGES[event.stage].name); break;
      case 'roar': ui.banner('The Goliath is angry'); break;
      case 'lost': if (event.lives > 0) ui.banner('Ball lost', event.lives === 1 ? 'Last life' : `${event.lives} lives left`); break;
      case 'cleared':
        ui.banner('Stage clear', `+${event.bonus.toLocaleString('en-US')} bonus`);
        save.unlocked = Math.max(save.unlocked, event.stage + 1);
        save.stage = event.stage + 1;
        store();
        break;
      case 'over': cardIn = CARD_DELAY.over; break;
      case 'won': cardIn = CARD_DELAY.won; break;
      default: break;
    }
  }

  function keepBest() {
    if (game.state.score <= save.best) return;
    save.best = game.state.score;
    newBest = true;
  }

  // --- controls ----------------------------------------------------------------------------------------------
  const held = new Set();
  const steer = () => game.input(0, { type: 'steer', dir: Number([...held].some(k => RIGHT.has(k))) - Number([...held].some(k => LEFT.has(k))) });

  function onKey(event) {
    if (event.ctrlKey || event.metaKey || event.altKey || /^F\d{1,2}$/.test(event.key)) return;
    event.stopImmediatePropagation(); // the base game's shortcuts stay quiet while the mod is open
    const { code } = event, down = event.type === 'keydown';
    if (LEFT.has(code) || RIGHT.has(code)) {
      if (root.activeElement?.tagName === 'INPUT') return; // the volume slider
      if (mode === 'game') event.preventDefault();
      if (down) { if (mode === 'game' && ['ready', 'playing'].includes(game.phase)) held.add(code); } else held.delete(code);
      steer();
      return;
    }
    if (!down || event.repeat) return;
    if (code === 'KeyM') { act('mute'); return; }
    if (mode !== 'game') return; // in the menu Enter and Space press the button in focus
    if (code === 'KeyP' || code === 'Escape') { event.preventDefault(); setPaused(game.phase !== 'paused'); return; }
    if ((code === 'Space' || code === 'Enter' || code === 'ArrowUp' || code === 'KeyW') && game.phase === 'ready') {
      event.preventDefault();
      audio.unlock();
      press('launch');
    }
  }
  for (const type of ['keydown', 'keyup', 'keypress']) window.addEventListener(type, onKey, { capture: true, signal });

  const aim = event => { if (mode === 'game') game.input(0, { type: 'aim', x: picture.fieldX(event.clientX, event.clientY) }); };
  ui.canvas.addEventListener('pointermove', aim, { signal });
  ui.canvas.addEventListener('pointerdown', event => {
    if (mode !== 'game') return;
    event.preventDefault();
    audio.unlock();
    ui.canvas.setPointerCapture(event.pointerId);
    aim(event);
    // A finger first puts the paddle in place; lifting it launches. A mouse is already there.
    if (event.pointerType !== 'touch') press('launch');
  }, { signal });
  ui.canvas.addEventListener('pointerup', event => { if (mode === 'game' && event.pointerType === 'touch') press('launch'); }, { signal });
  const away = () => { held.clear(); game.release(0); setPaused(true); };
  window.addEventListener('blur', away, { signal });
  document.addEventListener('visibilitychange', () => { if (document.hidden) away(); }, { signal });

  toMenu();

  function update(dt) {
    if (disposed) return;
    const step = Math.min(Math.max(dt, 0), 0.1), current = shownGame();
    time += step;
    renderer.fit();
    current.update(step);
    for (const event of current.drainEvents()) handle(event);
    if (mode === 'menu') { if (['over', 'won'].includes(demo.phase)) startDemo(); }
    else {
      keepBest();
      ui.showHud(game.state, { best: save.best, multiplier: game.multiplier });
      if (cardIn !== null && (cardIn -= step) <= 0) {
        cardIn = null;
        store();
        ui.show(game.phase, `Score ${game.state.score.toLocaleString('en-US')}${newBest ? ': a new best!' : ''}`);
      }
    }
    picture.update(current.state, current.phase === 'paused' ? 0 : step, time);
  }

  return {
    exclusiveSimulation: true,
    session: null,
    camera: picture.camera,
    update,
    render() { if (!disposed) renderer.render(); },
    isModalOpen: () => mode === 'menu' || !['ready', 'playing', 'cleared'].includes(game.phase),
    dispose,
    get state() { return game.state; },
    get game() { return game; },
  };
}
