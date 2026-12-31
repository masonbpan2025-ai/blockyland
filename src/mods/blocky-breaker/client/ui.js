// Blocky Breaker's page: the score line, the Goliath's health, the menu and the cards over the game. It holds no game
// state: it shows what it is given, and reports what is pressed through `onAction(action, value)`.

import css from './style.css?raw';
import { PADDLES, POWERS } from '../logic/blocks.js';
import { STAGES } from '../logic/stages.js';
import { MAX_LIVES } from '../logic/world.js';
import { iconSvg } from './icons.js';

const TIMED = Object.entries(POWERS).filter(([, p]) => p.seconds);
const hex = color => `#${color.toString(16).padStart(6, '0')}`;
const number = value => Math.round(value).toLocaleString('en-US');

/** The room the score line takes, which the camera keeps the field out of. On a narrow page it has two rows. */
export const hudMargin = width => (width < 700 ? { top: 96, bottom: 20, side: 4 } : { top: 74, bottom: 26, side: 10 });

const CARDS = {
  paused: { title: 'Paused', primary: ['resume', 'Resume'] },
  over: { title: 'Game over', primary: ['retry', 'Try again'] },
  won: { title: 'The Goliath has fallen', primary: ['restart', 'Play from stage 1'] },
};

export function createBreakerUI(root, { onAction, signal }) {
  root.innerHTML = `<style>${css}</style>
  <canvas class="world" aria-label="Blocky Breaker playing field"></canvas>
  <section class="hud" hidden>
    <div class="scores"><div class="score">Score <b data-score>0</b></div><div class="best">Best <b data-best>0</b></div></div>
    <div class="boss" hidden><span data-boss-name></span><div class="bar" role="progressbar" aria-label="Boss health" aria-valuemin="0" aria-valuemax="100"><i></i></div></div>
    <div class="right"><div class="hearts" role="img" data-hearts></div><div class="stage" data-stage></div></div>
    <button class="small pause" data-action="pause" aria-label="Pause">II</button>
  </section>
  <div class="effects">${TIMED.map(([name, p]) => `<div class="chip" data-effect="${name}" style="--c:${hex(p.color)}" hidden>${iconSvg(name)}<span>${p.label}</span><i></i></div>`).join('')}</div>
  <div class="combo" data-combo hidden></div>
  <div class="popups" aria-hidden="true"></div>
  <div class="banner" role="status"><b></b><span></span></div>
  <div class="hint" data-hint hidden>Click, tap or press Space to launch</div>
  <section class="menu" aria-labelledby="breaker-title">
    <h1 id="breaker-title">Blocky <em>Breaker</em></h1>
    <button class="play" data-action="play">Play</button>
    <h2>Stage</h2>
    <div class="stages" role="group" aria-label="Starting stage">${STAGES.map((s, i) => `<button data-action="stage" data-value="${i}" aria-pressed="false"><b>${i + 1}</b><span>${s.name}</span></button>`).join('')}</div>
    <h2>Paddle</h2>
    <div class="paddles" role="group" aria-label="Paddle">${Object.entries(PADDLES).map(([name, p]) => `<button data-action="paddle" data-value="${name}" aria-pressed="false"><i class="swatch ${name}"></i><b>${p.label}</b><span>${p.note}</span></button>`).join('')}</div>
    <div class="row"><button class="small" data-action="mute" data-sound></button><label>Volume <input type="range" min="0" max="100" data-volume></label><button class="small" data-action="exit">Exit mod</button></div>
    <p class="keys">Move with the mouse, a finger, or A / D and the arrow keys. Click or Space launches. P pauses, M mutes.</p>
  </section>
  <section class="card" role="dialog" aria-modal="true" aria-labelledby="breaker-card" hidden>
    <h2 id="breaker-card"></h2><p data-card-text></p>
    <div class="row"><button class="play" data-card-primary></button><button class="small" data-action="menu">Main menu</button><button class="small" data-action="mute" data-sound></button></div>
  </section>`;

  const $ = selector => root.querySelector(selector), all = selector => [...root.querySelectorAll(selector)];
  const hud = $('.hud'), menu = $('.menu'), card = $('.card'), banner = $('.banner'), popups = $('.popups'), combo = $('[data-combo]');
  const chips = Object.fromEntries(TIMED.map(([name]) => [name, $(`[data-effect="${name}"]`)]));

  root.addEventListener('click', event => {
    const button = event.target.closest('button[data-action]');
    if (button && !button.disabled) onAction(button.dataset.action, button.dataset.value);
  }, { signal });
  $('[data-volume]').addEventListener('input', event => onAction('volume', Number(event.target.value) / 100), { signal });

  // Text is written only when it changes: this runs every frame.
  const shown = new Map();
  function changed(key, value) { if (shown.get(key) === value) return false; shown.set(key, value); return true; }

  function showHud(state, { best, multiplier }) {
    if (changed('score', state.score)) $('[data-score]').textContent = number(state.score);
    if (changed('best', best)) $('[data-best]').textContent = number(best);
    if (changed('lives', state.lives)) {
      const hearts = $('[data-hearts]');
      hearts.innerHTML = Array.from({ length: Math.max(3, state.lives) }, (_, i) => `<i class="${i < state.lives ? 'full' : ''}">${iconSvg('heart')}</i>`).join('');
      hearts.setAttribute('aria-label', `${state.lives} of ${MAX_LIVES} lives`);
    }
    if (changed('stage', state.stage)) $('[data-stage]').textContent = STAGES[state.stage].boss ? `Stage ${state.stage + 1} Boss` : `Stage ${state.stage + 1}`;
    const { boss } = state, health = boss ? Math.ceil(boss.hp / boss.max * 100) : -1;
    if (changed('boss', health)) {
      $('.boss').hidden = !boss;
      if (boss) {
        $('[data-boss-name]').textContent = boss.name;
        $('.bar i').style.width = `${health}%`;
        $('.bar').setAttribute('aria-valuenow', health);
      }
    }
    for (const [name, chip] of Object.entries(chips)) {
      const left = state.effects[name], step = Math.ceil(left / POWERS[name].seconds * 50);
      if (changed(`effect-${name}`, step)) { chip.hidden = step <= 0; chip.querySelector('i').style.width = `${step * 2}%`; }
    }
    if (changed('combo', multiplier)) { combo.hidden = multiplier < 2; combo.textContent = `x${multiplier} combo`; }
    const waiting = state.phase === 'ready';
    if (changed('hint', waiting)) $('[data-hint]').hidden = !waiting;
  }

  let bannerTimer = 0;
  return {
    canvas: $('canvas'),
    showHud,
    /** Which of the page's parts is up: 'menu', 'game', or a card (paused, over, won) over the game. */
    show(mode, text = '') {
      const about = CARDS[mode];
      menu.hidden = mode !== 'menu';
      hud.hidden = mode === 'menu';
      $('.effects').hidden = mode === 'menu';
      card.hidden = !about;
      if (mode === 'menu') { combo.hidden = true; $('[data-hint]').hidden = true; banner.classList.remove('on'); shown.delete('combo'); shown.delete('hint'); }
      if (about) {
        $('#breaker-card').textContent = about.title;
        $('[data-card-text]').textContent = text;
        const primary = $('[data-card-primary]');
        [primary.dataset.action, primary.textContent] = about.primary;
        primary.focus();
      } else if (mode === 'menu') $('.menu .play').focus();
      else root.activeElement?.blur();
    },
    showChoices({ stage, unlocked, paddle, muted, volume }) {
      for (const button of all('[data-action="stage"]')) {
        const index = Number(button.dataset.value);
        button.disabled = index > unlocked;
        button.setAttribute('aria-pressed', String(index === stage));
        button.title = button.disabled ? `Finish stage ${index} to open this one` : '';
      }
      for (const button of all('[data-action="paddle"]')) button.setAttribute('aria-pressed', String(button.dataset.value === paddle));
      for (const button of all('[data-sound]')) button.textContent = muted ? 'Sound off' : 'Sound on';
      $('[data-volume]').value = Math.round(volume * 100);
    },
    banner(title, text = '') {
      banner.querySelector('b').textContent = title;
      banner.querySelector('span').textContent = text;
      banner.classList.add('on');
      clearTimeout(bannerTimer);
      bannerTimer = setTimeout(() => banner.classList.remove('on'), 1700);
    },
    /** Points floating up from a place on the page. */
    popup({ x, y }, text, big = false) {
      if (popups.childElementCount > 24) popups.firstElementChild.remove();
      const el = document.createElement('span');
      el.textContent = text;
      if (big) el.className = 'big';
      el.style.left = `${Math.round(x)}px`;
      el.style.top = `${Math.round(y)}px`;
      el.addEventListener('animationend', () => el.remove());
      popups.append(el);
    },
    dispose() { clearTimeout(bannerTimer); },
  };
}
