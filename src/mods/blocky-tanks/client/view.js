// Blocky Tanks' view: the engine mounts it through api.registerGame (index.js) when the Blocky Tanks world opens,
// calls update(dt) and render() every frame while it is the exclusive simulation, and dispose() when the world
// closes. It joins the rules (server/game.js over logic/), the picture (tankRenderer.js and overlay.js), the
// interface (tankUI.js) and the sounds (tankAudio.js). Every listener is bound to one AbortController.
//
// The match runs from the moment the world opens: the bots play behind the start menu, and on after the player is
// destroyed, while the camera watches the leader (or whoever destroyed the player).

import { createGame } from '../server/game.js';
import { CLASSES, ABILITIES } from '../logic/tanks.js';
import { createTankRenderer } from './tankRenderer.js';
import { createOverlay } from './overlay.js';
import { createTankUI, formatScore } from './tankUI.js';
import { createTankAudio } from './tankAudio.js';
import { levelUpBanner } from './levelUp.js';

const STORE = 'blocky_tanks:settings';
/** The base game's own HUD, hidden while the mod plays and put back after. */
const BASE_HUD = '#hud,#effect-hud,#status-bars,#hotbar,#crosshair,#chat-messages,#debug-screen,#debug-screen-right,#offhand-hud-slot';
const MOVE = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
const STAT_KEYS = { Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3, Digit5: 4, Digit6: 5, Digit7: 6, Digit8: 7, Numpad1: 0, Numpad2: 1, Numpad3: 2, Numpad4: 3, Numpad5: 4, Numpad6: 5, Numpad7: 6, Numpad8: 7 };
const lerp = (a, b, t) => a + (b - a) * t;

function read(key, fallback) {
  try { const raw = localStorage.getItem(key); return raw === null ? fallback : JSON.parse(raw); } catch { return fallback; }
}
function write(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; }
}

export function createTanksView(api) {
  const game = api.game;
  const abort = new AbortController(), signal = abort.signal;
  const container = document.createElement('div');
  container.dataset.gameMod = 'blocky_tanks';
  document.body.append(container);
  const shadow = container.attachShadow({ mode: 'open' });

  if (document.pointerLockElement) document.exitPointerLock();
  if (game?.player) api.extend(game.player, { controlsDisabled: true });
  const hideHud = document.createElement('style');
  hideHud.dataset.gameMod = 'blocky_tanks';
  hideHud.textContent = `${BASE_HUD.split(',').join(', ')} { display: none !important; } body > canvas, #game-container canvas { cursor: crosshair; }`;
  document.head.append(hideHud);

  const stored = read(STORE, {}) ?? {};
  const settings = {
    name: typeof stored.name === 'string' ? stored.name.slice(0, 16) : '',
    volume: Number.isFinite(stored.volume) ? Math.max(0, Math.min(1, stored.volume)) : 0.6,
    sound: stored.sound !== false,
    names: stored.names !== false,
    shadows: stored.shadows !== false,
    autofire: false,
  };
  const save = () => write(STORE, { name: settings.name, volume: settings.volume, sound: settings.sound, names: settings.names, shadows: settings.shadows });

  const logic = createGame({ seed: (Math.random() * 2 ** 31) >>> 0 });
  const world = logic.world;
  const audio = createTankAudio({ volume: settings.volume, muted: !settings.sound });
  const renderer = createTankRenderer(game);
  renderer.buildArena(world.maze);
  renderer.setShadows(settings.shadows);
  const ui = createTankUI(shadow, { onAction: act, signal });
  const overlay = createOverlay(ui.root);
  ui.setMaze(world.maze);
  ui.setSettings(settings);
  ui.name = settings.name;
  ui.showMenu('start');

  const held = new Set();
  const mouse = { x: 0, y: 0, seen: false, fire: false };
  let spaceFire = false, time = 0, lastDt = 0, disposed = false;
  let menuAt = null, lastPhase = 'menu', boardAt = 0, statusAt = 0, frames = 0, fpsAt = 0, fps = 60;
  let snap = logic.snapshot();
  /** The level-up banner on the screen, if one is up: a quick level-up joins it (levelUp.js). */
  let banner = null;

  function releaseControls() {
    held.clear();
    mouse.fire = false;
    spaceFire = false;
    logic.release();
  }

  function play() {
    audio.unlock();
    audio.click();
    const name = ui.name.trim();
    settings.name = name;
    save();
    releaseControls();
    if (logic.input(0, { type: 'spawn', name })) {
      if (settings.autofire) logic.input(0, { type: 'autofire', on: true });
      menuAt = null;
      ui.hideMenu();
      snap = logic.snapshot();
      const p = world.player;
      renderer.follow(p.x, p.z, p.s.fov, 0, true);
    }
  }

  function leave() {
    const title = document.getElementById('btn-title-screen');
    if (title) title.click();
    else { api.loader?.closeWorld?.(); location.assign('/'); }
  }

  function toggleAutofire(on) {
    if (!world.player) { settings.autofire = typeof on === 'boolean' ? on : !settings.autofire; ui.setSettings(settings); return; }
    logic.input(0, { type: 'autofire', on });
    settings.autofire = world.player.input.autofire;
    ui.setSettings(settings);
    ui.notice(`Auto Fire: ${settings.autofire ? 'ON' : 'OFF'}`, 1100);
  }

  function act(action, value) {
    audio.unlock();
    switch (action) {
      case 'play': play(); break;
      case 'leave': audio.click(); leave(); break;
      case 'settings': audio.click(); ui.showSettings(!ui.settingsOpen); break;
      case 'settings-done': audio.click(); ui.showSettings(false); break;
      case 'stat': if (logic.input(0, { type: 'stat', index: value })) snap = logic.snapshot(); break;
      case 'upgrade': logic.input(0, { type: 'upgrade', classId: value }); break;
      case 'ignore-upgrades': audio.click(); ui.ignoreUpgrades(); break;
      case 'setting': {
        const { key, value: v } = value;
        if (key === 'sound') { settings.sound = Boolean(v); audio.setMuted(!settings.sound); }
        else if (key === 'volume') settings.volume = audio.setVolume(v);
        else if (key === 'names') settings.names = Boolean(v);
        else if (key === 'shadows') { settings.shadows = Boolean(v); renderer.setShadows(settings.shadows); }
        else if (key === 'autofire') toggleAutofire(Boolean(v));
        save();
        break;
      }
      default: break;
    }
  }

  // --- keys: the mod's while it is open, so the base game's shortcuts stay quiet ---------------------------
  function onKey(event) {
    if (event.ctrlKey || event.metaKey || event.altKey || /^F\d{1,2}$/.test(event.key)) return;
    event.stopImmediatePropagation();
    if (event.type === 'keypress') return;
    const down = event.type === 'keydown', code = event.code;
    if (down) audio.unlock();
    if (ui.chatFocused) {
      if (down && code === 'Enter') {
        event.preventDefault();
        const text = ui.takeChat();
        if (text.trim()) logic.input(0, { type: 'chat', text });
        ui.blurChat();
      } else if (down && code === 'Escape') { event.preventDefault(); ui.takeChat(); ui.blurChat(); }
      return;
    }
    if (ui.nameFocused) { if (down && code === 'Enter') { event.preventDefault(); play(); } return; }
    if (ui.settingsOpen) { if (down && code === 'Escape') { event.preventDefault(); act('settings-done'); } return; }
    if (ui.menuOpen) { if (down && code === 'Enter') { event.preventDefault(); play(); } return; }
    if (MOVE[code]) { event.preventDefault(); if (down) held.add(code); else held.delete(code); return; }
    if (code === 'Space') { event.preventDefault(); spaceFire = down; return; }
    if (code === 'ShiftLeft' || code === 'ShiftRight') { if (down && !event.repeat) logic.input(0, { type: 'ability' }); return; }
    if (!down || event.repeat) return;
    if (code === 'KeyE') toggleAutofire();
    else if (code in STAT_KEYS) act('stat', STAT_KEYS[code]);
    else if (code === 'KeyT' || code === 'Enter') { event.preventDefault(); releaseControls(); ui.focusChat(); }
    else if (code === 'KeyM') { settings.sound = !settings.sound; audio.setMuted(!settings.sound); ui.setSettings(settings); save(); ui.notice(`Sound ${settings.sound ? 'on' : 'off'}`, 900); }
    else if (code === 'Escape') { event.preventDefault(); act('settings'); }
  }
  for (const type of ['keydown', 'keyup', 'keypress']) window.addEventListener(type, onKey, { capture: true, signal });

  // --- the mouse: aim, fire, ability, zoom ------------------------------------------------------------------
  function onPointer(event) {
    if (event.type === 'pointermove' || event.type === 'mousemove') { mouse.x = event.clientX; mouse.y = event.clientY; mouse.seen = true; }
    if (ui.owns(event)) return;
    if (event.type === 'contextmenu') { event.preventDefault(); event.stopImmediatePropagation(); return; }
    if (event.type === 'pointermove' || event.type === 'mousemove') return;
    event.stopImmediatePropagation();
    if (ui.menuOpen || ui.settingsOpen) return;
    if (event.type === 'pointerdown') {
      audio.unlock();
      if (ui.chatFocused) ui.blurChat();
      if (event.button === 0) mouse.fire = true;
      else if (event.button === 2) logic.input(0, { type: 'ability' });
    } else if (event.type === 'pointerup' && event.button === 0) mouse.fire = false;
  }
  for (const type of ['pointerdown', 'pointerup', 'pointermove', 'mousedown', 'mouseup', 'click', 'dblclick', 'contextmenu']) {
    window.addEventListener(type, onPointer, { capture: true, signal });
  }
  window.addEventListener('wheel', event => {
    if (ui.owns(event) || ui.menuOpen) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    renderer.setZoom(renderer.zoom * (event.deltaY > 0 ? 1.07 : 1 / 1.07));
  }, { capture: true, passive: false, signal });
  const blur = () => releaseControls();
  window.addEventListener('blur', blur, { signal });
  document.addEventListener('visibilitychange', () => { if (document.hidden) blur(); }, { signal });

  // --- the rules' events: sounds, popups, notices -------------------------------------------------------------
  function nearness(x, z) {
    const d = Math.hypot(x - renderer.focus.x, z - renderer.focus.z);
    return Math.max(0, 1 - d / 24);
  }

  function handleEvents() {
    const playerId = world.player?.id ?? -1;
    for (const e of logic.drainEvents()) {
      renderer.onEvent(e, playerId);
      switch (e.type) {
        case 'shoot': audio.shoot(e.player ? 1 : nearness(e.x, e.z) * 0.45, e.charged); break;
        case 'hit': if (e.player) audio.hurt(); else if (e.owner === playerId) audio.hit(1); break;
        case 'wall': if (world.byId.get(e.owner ?? -1)?.isPlayer) audio.wall(1); break;
        case 'shapeDie':
          audio.pop(e.shape, e.player ? 1 : nearness(e.x, e.z) * 0.35);
          if (e.player) overlay.addPopup(e.x, e.z, `+${e.xp} XP`);
          break;
        case 'tankXp': if (e.player) overlay.addPopup(e.x, e.z, `+${formatScore(e.xp)} XP`, { big: true }); break;
        case 'tankDie': audio.boom(e.player ? 1 : nearness(e.x, e.z)); break;
        case 'levelUp': {
          // Three ways at once: a banner in the upper middle, "Level N!" rising from the tank, the level bar flashing.
          audio.levelUp();
          banner = levelUpBanner(e, world.player?.classId, banner, time);
          ui.levelUp(banner);
          const p = world.player;
          if (p?.alive) overlay.addPopup(p.x, p.z, `Level ${e.level}!`, { color: '#ffd84a', big: true });
          break;
        }
        case 'upgrade': if (e.player) { audio.upgrade(); ui.notice(`You are now a ${CLASSES[e.classId].name}`, 1800); } break;
        case 'stat': audio.stat(); break;
        case 'notice': ui.notice(e.text, 2000); break;
        case 'chat': ui.addChat(e); if (!e.isPlayer) audio.chat(); break;
        case 'ability': if (e.player) { if (e.ability === 'dash') audio.dash(); ui.notice(ABILITIES[e.ability]?.name ?? '', 800); } break;
        default: break;
      }
    }
  }

  /** What the camera watches when the player is not on the field: the one who destroyed them, or the leader. */
  function spectateTarget() {
    const killer = world.death && world.tanks.find(t => t.alive && t.name === world.death.by);
    if (killer) return killer;
    const leader = snap.leaderboard[0];
    return leader ? world.byId.get(leader.id) : null;
  }

  function update(dt) {
    if (disposed) return;
    const step = Math.min(Math.max(dt, 0), 0.1);
    time += step;
    lastDt = step;
    const p = world.player;
    if (p?.alive && !ui.menuOpen) {
      let mx = 0, mz = 0;
      if (!ui.chatFocused) for (const code of held) { mx += MOVE[code][0]; mz += MOVE[code][1]; }
      const len = Math.hypot(mx, mz) || 1;
      logic.input(0, { type: 'move', x: mx / len, z: mz / len });
      if (mouse.seen) {
        const point = renderer.floorPoint(mouse.x, mouse.y);
        if (point) logic.input(0, { type: 'aim', x: point.x, z: point.z });
      }
      logic.input(0, { type: 'fire', down: mouse.fire || spaceFire });
    }
    logic.update(step);
    handleEvents();
    snap = logic.snapshot();

    // The camera: on the player, else on whoever the menu watches.
    const alpha = Math.min(1, logic.alpha);
    if (p?.alive) renderer.follow(lerp(p.px, p.x, alpha), lerp(p.pz, p.z, alpha), p.s.fov, step);
    else {
      const target = spectateTarget();
      if (target) renderer.follow(lerp(target.px, target.x, alpha), lerp(target.pz, target.z, alpha), 1.15, step * 0.5);
    }
    renderer.update(world, alpha, step);

    // Death: the respawn card comes up after a moment, over the explosion.
    if (snap.phase === 'dead' && lastPhase === 'playing') { menuAt = time + 1.6; releaseControls(); }
    lastPhase = snap.phase;
    if (menuAt !== null && time >= menuAt) { menuAt = null; ui.showMenu('dead', snap.death); }

    ui.setPlayer(snap.player ?? { name: settings.name || 'Unnamed', hp: 0, maxHp: 50, score: 0, level: 1, className: 'Tank', stats: [0, 0, 0, 0, 0, 0, 0, 0], points: 0,
      upgrades: [], levelScore: 0, nextLevelScore: 4, ability: 'dash', abilityCd: 0, alive: false }, snap.topScore);
    if (time >= boardAt) { boardAt = time + 0.25; ui.setLeaderboard(snap.leaderboard); }
    frames++;
    const now = performance.now();
    if (now - fpsAt >= 500) { fps = Math.round((frames * 1000) / (now - fpsAt)); frames = 0; fpsAt = now; }
    if (time >= statusAt) { statusAt = time + 0.5; ui.setStatus({ playing: snap.playing, fps, autofire: settings.autofire, zoom: renderer.zoom }); ui.ageChat(performance.now(), ui.chatFocused); }
    const watched = p?.alive ? p : spectateTarget();
    ui.drawMinimap(watched ? { x: watched.x, z: watched.z } : null, watched ? (p?.alive ? p.aim : 0) : 0, (time * 1.2) % 1);
  }

  function render() {
    if (disposed) return;
    renderer.render();
    const size = renderer.size;
    ui.resize(size.x, size.y);
    overlay.resize(size.x, size.y);
    overlay.draw(world, renderer.project, { alpha: Math.min(1, logic.alpha), ppu: renderer.ppu, showNames: settings.names, dt: lastDt });
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    abort.abort();
    ui.dispose();
    overlay.dispose();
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
    render,
    isModalOpen: () => ui.menuOpen || ui.settingsOpen,
    dispose,
    get state() { return snap; },
    /** For tests and the Agent Control bridge: the rules' own handle. */
    get game() { return logic; },
  };
}
