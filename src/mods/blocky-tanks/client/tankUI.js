// Blocky Tanks' interface: the HUD round the edges (title and upgrade cards, leaderboard, chat and stat bars, the
// player's bars, status and minimap), the start / respawn menu and the settings panel. It owns no game state: it
// shows what it is told and reports what is pressed through `onAction(action, value)`.

import css from './style.css?raw';
import { CLASSES, STATS, MAX_STAT, MAX_CAP, ABILITIES } from '../logic/tanks.js';
import { TANK_COLORS } from '../logic/world.js';
import { formatScore, formatTime } from './format.js';
import { BANNER_SECONDS } from './levelUp.js';

export const TITLE = 'blockytanks.io';
export const GAME_NAME = 'Blocky Tanks';
const CARD_COLORS = ['#7fdcc0', '#a9e06c', '#ef8a84', '#f2c45e', '#7fa9ef', '#b791ef'];

const GEAR = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#2c2e33" d="M19.4 13a7.5 7.5 0 0 0 0-2l2.1-1.6-2-3.5-2.5 1a7.6 7.6 0 0 0-1.7-1L15 3h-4l-.4 2.9a7.6 7.6 0 0 0-1.7 1l-2.5-1-2 3.5L6.6 11a7.5 7.5 0 0 0 0 2l-2.1 1.6 2 3.5 2.5-1c.5.4 1.1.7 1.7 1L11 21h4l.4-2.9c.6-.3 1.2-.6 1.7-1l2.5 1 2-3.5zM13 15.5A3.5 3.5 0 1 1 13 8.5a3.5 3.5 0 0 1 0 7z"/></svg>`;

const esc = text => String(text).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export { formatScore, formatTime };

const hexCss = hex => `#${(hex ?? 0x888888).toString(16).padStart(6, '0')}`;

/** A tank seen from above, as in the leaderboard and on the upgrade cards: grey barrels under a round body. */
export function drawTankIcon(g, classId, colorHex, cx, cy, r, angle = -Math.PI / 4) {
  const cls = CLASSES[classId] ?? CLASSES.basic, k = r / 0.82;
  g.save();
  g.translate(cx, cy);
  g.lineJoin = 'round';
  g.lineWidth = Math.max(1.5, r * 0.14);
  if (cls.shell) {
    // The Smasher line's dark shell: a hexagon, or an eight-pointed star of spikes.
    const n = cls.shell === 'spike' ? 16 : 6;
    g.beginPath();
    for (let i = 0; i < n; i++) {
      const a = angle + (i / n) * Math.PI * 2, d = r * (cls.shell === 'spike' && i % 2 ? 1.12 : 1.42);
      if (i) g.lineTo(Math.cos(a) * d, Math.sin(a) * d); else g.moveTo(Math.cos(a) * d, Math.sin(a) * d);
    }
    g.closePath();
    g.fillStyle = '#2f3237';
    g.fill();
  }
  const autos = [];
  for (const b of cls.barrels) {
    if (b.kind === 'auto') { autos.push(b); continue; }
    g.save();
    g.rotate(angle + b.angle);
    const len = b.length * k, w = b.width * k, off = b.offset * k, end = (w * b.flare) / 2;
    g.beginPath();
    g.moveTo(0, off - w / 2); g.lineTo(len, off - end); g.lineTo(len, off + end); g.lineTo(0, off + w / 2); g.closePath();
    g.fillStyle = b.kind === 'drone' ? hexCss(colorHex) : '#a3a9b0';
    g.strokeStyle = '#55595f';
    g.fill(); g.stroke();
    g.restore();
  }
  g.beginPath();
  g.arc(0, 0, r, 0, Math.PI * 2);
  g.fillStyle = hexCss(colorHex);
  g.strokeStyle = 'rgba(0,0,0,0.45)';
  g.fill(); g.stroke();
  // Auto turrets on top: a grey disc and a short barrel pointing out from the middle (or ahead, for a centre one).
  for (const b of autos) {
    const a = angle + b.angle, mx = Math.cos(a) * b.mount * k, mz = Math.sin(a) * b.mount * k;
    g.save();
    g.translate(mx, mz);
    g.rotate(a);
    g.fillStyle = '#a3a9b0'; g.strokeStyle = '#55595f';
    g.fillRect(0, (-b.width * k) / 2, b.length * k, b.width * k);
    g.strokeRect(0, (-b.width * k) / 2, b.length * k, b.width * k);
    g.beginPath(); g.arc(0, 0, b.width * k * 0.85, 0, Math.PI * 2); g.fill(); g.stroke();
    g.restore();
  }
  g.restore();
}

export function createTankUI(shadow, { onAction, signal }) {
  shadow.innerHTML = `<style>${css}</style>
  <div class="root">
    <div class="corner tl">
      <div class="brand"><button class="gear" data-action="settings" title="Settings (Esc)" aria-label="Settings">${GEAR}</button>
        <span class="title ol">${TITLE} [BLOCKYLAND MOD]</span></div>
      <div class="upgrades" hidden><div class="up-head ol">Choose an upgrade</div><div class="up-grid"></div>
        <button class="up-ignore ol" data-action="ignore-upgrades">Ignore</button></div>
    </div>
    <div class="corner tr"><div class="lb-title ol">Leaderboard</div><div class="lb-rows"></div></div>
    <div class="corner bl">
      <div class="feed"></div>
      <input class="chat" maxlength="80" placeholder="Press t to chat" spellcheck="false" autocomplete="off" aria-label="Chat">
      <div class="stats-wrap"><div class="points ol none">x0</div><div class="stats">
        ${STATS.map((s, i) => `<div class="stat" data-i="${i}" style="--c:${s.color}">
          <div class="stat-bar"><div class="segs">${'<i></i>'.repeat(MAX_CAP)}</div><span class="stat-name ol">${s.name}</span><span class="stat-key">${i + 1}</span></div>
          <button class="plus" data-action="stat" data-value="${i}" title="${s.name} (${i + 1})" aria-label="Add a point to ${s.name}">+</button></div>`).join('')}
      </div></div>
    </div>
    <div class="corner bc">
      <div class="pname ol"></div>
      <div class="hbar hp"><div class="fill"></div><span class="ol"></span></div>
      <div class="hbar score"><div class="fill"></div><span class="ol"></span></div>
      <div class="hbar level"><div class="fill"></div><span class="ol"></span></div>
      <div class="ability ol"><kbd>Shift</kbd><span class="ab-name"></span><span class="cd"><i></i></span></div>
    </div>
    <div class="corner br">
      <div class="status ol"><div class="st-playing"></div><div class="st-mode"></div><div class="st-fps"></div></div>
      <div class="minimap"><canvas width="196" height="196"></canvas></div>
    </div>
    <div class="notice ol"></div>
    <div class="lvlup"><div class="lvl-pop"><div class="lvl-title ol"></div><div class="lvl-detail ol"></div></div></div>
    <section class="menu" hidden>
      <div class="menu-card">
        <h1 class="logo"><span class="big ol">blocky<em>tanks</em>.io</span><small class="ol">[BLOCKYLAND MOD]</small></h1>
        <div class="death" hidden>
          <div class="death-title ol">You were destroyed by <b></b></div>
          <div class="death-stats ol"></div>
        </div>
        <div class="name-row"><input class="name" maxlength="16" placeholder="Tank name" spellcheck="false" autocomplete="off" aria-label="Tank name">
          <button class="play" data-action="play">Play</button></div>
        <div class="hint ol"><kbd>WASD</kbd> move &nbsp; <kbd>Mouse</kbd> aim &nbsp; <kbd>Click</kbd>/<kbd>Space</kbd> fire &nbsp; <kbd>E</kbd> auto-fire<br>
          <kbd>Right click</kbd>/<kbd>Shift</kbd> ability &nbsp; <kbd>1</kbd>-<kbd>8</kbd> stats &nbsp; <kbd>T</kbd> chat &nbsp; <kbd>Wheel</kbd> zoom</div>
        <button class="leave" data-action="leave">Back to Blockyland</button>
      </div>
    </section>
    <section class="settings" hidden>
      <div class="set-card ol">
        <h2>Settings</h2>
        <label><input type="checkbox" data-set="sound"> Sound</label>
        <label>Volume <input type="range" min="0" max="1" step="0.05" data-set="volume"></label>
        <label><input type="checkbox" data-set="names"> Names above tanks</label>
        <label><input type="checkbox" data-set="shadows"> Shadows</label>
        <label><input type="checkbox" data-set="autofire"> Auto-fire (E)</label>
        <div class="set-buttons"><button data-action="leave">Leave ${GAME_NAME}</button><button data-action="settings-done">Done</button></div>
      </div>
    </section>
  </div>`;
  const $ = selector => shadow.querySelector(selector);
  const root = $('.root');
  const el = {
    upgrades: $('.upgrades'), upGrid: $('.up-grid'), lbRows: $('.lb-rows'), feed: $('.feed'), chat: $('.chat'), points: $('.points'),
    stats: [...shadow.querySelectorAll('.stat')], pname: $('.pname'), hp: $('.hbar.hp'), score: $('.hbar.score'), level: $('.hbar.level'),
    ability: $('.ability'), abName: $('.ab-name'), abFill: $('.ability .cd i'), playing: $('.st-playing'), mode: $('.st-mode'), fps: $('.st-fps'),
    minimap: $('.minimap canvas'), notice: $('.notice'), lvlup: $('.lvlup'), lvlTitle: $('.lvl-title'), lvlDetail: $('.lvl-detail'), menu: $('.menu'), death: $('.death'), deathBy: $('.death-title b'),
    deathStats: $('.death-stats'), name: $('.name'), play: $('.play'), settings: $('.settings'),
  };
  const statSegs = el.stats.map(row => [...row.querySelectorAll('.segs i')]);
  const statPlus = el.stats.map(row => row.querySelector('.plus'));

  shadow.addEventListener('click', event => {
    const button = event.target.closest?.('[data-action]');
    if (!button) return;
    event.preventDefault();
    const action = button.dataset.action;
    onAction(action, action === 'stat' ? Number(button.dataset.value) : button.dataset.value);
    if (action !== 'play') button.blur?.();
  }, { signal });
  shadow.addEventListener('input', event => {
    const key = event.target.dataset?.set;
    if (!key) return;
    onAction('setting', { key, value: event.target.type === 'checkbox' ? event.target.checked : Number(event.target.value) });
  }, { signal });

  // --- the player's corner bars, stats and upgrades ------------------------------------------------------------
  const last = {};
  const set = (key, value, apply) => { if (last[key] !== value) { last[key] = value; apply(value); } };
  let upgradeKey = '', ignoredKey = '';

  function setPlayer(p, topScore) {
    if (!p) return;
    set('name', p.name, v => { el.pname.textContent = v; });
    const hp = Math.max(0, Math.ceil(p.hp)), maxHp = Math.round(p.maxHp);
    set('hp', `${hp}/${maxHp}`, () => {
      el.hp.querySelector('.fill').style.width = `${(100 * hp) / Math.max(1, maxHp)}%`;
      el.hp.querySelector('span').textContent = `Health: ${hp} / ${maxHp}`;
    });
    set('score', `${p.score}|${topScore}`, () => {
      el.score.querySelector('.fill').style.width = `${Math.max(3, Math.min(100, (100 * p.score) / Math.max(1, topScore)))}%`;
      el.score.querySelector('span').textContent = `Score: ${p.score.toLocaleString('en-US')}`;
    });
    const progress = p.nextLevelScore ? (p.score - p.levelScore) / Math.max(1, p.nextLevelScore - p.levelScore) : 1;
    set('level', `${p.level}|${p.className}|${Math.round(progress * 200)}`, () => {
      el.level.querySelector('.fill').style.width = `${Math.max(3, progress * 100)}%`;
      el.level.querySelector('span').textContent = `Lvl ${p.level} ${p.className}`;
    });
    // Each stat shows as many segments as its class lets it take: seven, ten in the Smasher line, none for its guns.
    const caps = p.caps ?? p.stats.map(() => MAX_STAT);
    set('stats', `${p.stats.join(',')}|${p.points}|${caps.join(',')}`, () => {
      p.stats.forEach((value, i) => {
        const cap = caps[i];
        el.stats[i].style.setProperty('--n', String(Math.max(1, cap)));
        statSegs[i].forEach((seg, j) => { seg.classList.toggle('on', j < value); seg.hidden = j >= cap; });
        el.stats[i].classList.toggle('max', value >= cap);
        el.stats[i].classList.toggle('locked', cap <= 0);
        statPlus[i].disabled = p.points <= 0 || value >= cap;
      });
      el.points.textContent = `x${p.points}`;
      el.points.classList.toggle('none', p.points <= 0);
    });
    const ability = ABILITIES[p.ability];
    set('abName', ability?.name ?? '', v => { el.abName.textContent = v; });
    const ready = p.abilityCd <= 0;
    const fill = ready ? 1 : 1 - p.abilityCd / (ability?.cooldown ?? 1);
    set('abFill', Math.round(fill * 50), () => { el.abFill.style.width = `${fill * 100}%`; el.ability.classList.toggle('ready', ready); });
    // Upgrade cards: shown while the tree offers something, until "Later" is pressed for this set.
    const key = p.alive ? p.upgrades.join(',') : '';
    if (key !== upgradeKey) {
      upgradeKey = key;
      el.upGrid.innerHTML = '';
      p.upgrades.forEach((id, i) => {
        const card = document.createElement('button');
        card.className = 'card';
        card.dataset.action = 'upgrade';
        card.dataset.value = id;
        card.style.setProperty('--c', CARD_COLORS[i % CARD_COLORS.length]);
        card.title = `Become a ${CLASSES[id].name}`;
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 152;
        drawTankIcon(canvas.getContext('2d'), id, TANK_COLORS.blue, 76, 80, 30);
        const label = document.createElement('span');
        label.className = 'ol';
        label.textContent = CLASSES[id].name;
        card.append(canvas, label);
        el.upGrid.append(card);
      });
    }
    el.upgrades.hidden = !key || key === ignoredKey;
  }

  /** "Ignore" hides the cards until the next level-up; the choice stays open meanwhile. */
  function ignoreUpgrades() { ignoredKey = upgradeKey; el.upgrades.hidden = true; }

  // --- the leaderboard --------------------------------------------------------------------------------------
  let rows = [];
  function setLeaderboard(list) {
    const top = Math.max(1, list[0]?.score ?? 1);
    while (rows.length < list.length) {
      const row = document.createElement('div');
      row.className = 'lb-row';
      row.innerHTML = '<div class="lb-fill"></div><canvas class="lb-icon" width="72" height="44"></canvas><span class="lb-text ol"></span>';
      el.lbRows.append(row);
      rows.push({ row, fill: row.querySelector('.lb-fill'), icon: row.querySelector('canvas'), text: row.querySelector('.lb-text'), key: '' });
    }
    while (rows.length > list.length) rows.pop().row.remove();
    list.forEach((entry, i) => {
      const r = rows[i];
      r.fill.style.width = `${Math.max(9, (100 * entry.score) / top)}%`;
      r.text.textContent = `${entry.name} - ${formatScore(entry.score)}`;
      r.row.classList.toggle('me', entry.isPlayer);
      const key = `${entry.classId}|${entry.color}`;
      if (key !== r.key) {
        r.key = key;
        const g = r.icon.getContext('2d');
        g.clearRect(0, 0, 72, 44);
        drawTankIcon(g, entry.classId, TANK_COLORS[entry.color], 26, 22, 13, 0);
      }
    });
  }

  // --- chat -------------------------------------------------------------------------------------------------
  const lines = [];
  function addChat(line) {
    const div = document.createElement('div');
    div.className = 'line ol';
    div.innerHTML = `<b style="color:${hexCss(TANK_COLORS[line.color])}">${esc(line.name)}:</b>${esc(line.text)}`;
    el.feed.append(div);
    lines.push({ div, at: performance.now() });
    while (lines.length > 7) lines.shift().div.remove();
  }
  function ageChat(now, keep) {
    for (const line of lines) line.div.classList.toggle('old', !keep && now - line.at > 14000);
  }

  // --- the minimap ------------------------------------------------------------------------------------------
  let mapBase = null;
  function setMaze(maze) {
    const size = 196, pad = 6, canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const g = canvas.getContext('2d'), cell = (size - pad * 2) / Math.max(maze.cols, maze.rows);
    g.fillStyle = '#d9dbde'; g.fillRect(0, 0, size, size);
    g.fillStyle = '#8b8f95';
    for (let y = 0; y < maze.rows; y++) for (let x = 0; x < maze.cols; x++) {
      if (maze.solid[y * maze.cols + x]) g.fillRect(pad + x * cell, pad + y * cell, Math.ceil(cell), Math.ceil(cell));
    }
    g.strokeStyle = '#8b8f95'; g.lineWidth = 2; g.strokeRect(pad - 1, pad - 1, size - pad * 2 + 2, size - pad * 2 + 2);
    mapBase = { canvas, pad, cell, maze };
  }
  function drawMinimap(point, angle, pulse) {
    if (!mapBase) return;
    const g = el.minimap.getContext('2d'), { pad, cell, maze } = mapBase;
    g.drawImage(mapBase.canvas, 0, 0);
    if (!point) return;
    const x = pad + (point.x / maze.cell) * cell, y = pad + (point.z / maze.cell) * cell;
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    g.beginPath(); g.moveTo(8, 0); g.lineTo(-6, -6); g.lineTo(-3, 0); g.lineTo(-6, 6); g.closePath();
    g.fillStyle = '#1d1f24'; g.fill();
    g.restore();
    g.beginPath(); g.arc(x, y, 9 + pulse * 3, 0, Math.PI * 2); g.strokeStyle = `rgba(30,167,232,${0.6 - pulse * 0.5})`; g.lineWidth = 2; g.stroke();
  }

  // --- menus, notices, status ---------------------------------------------------------------------------------
  let noticeTimer = 0;
  function notice(text, ms = 1800) {
    el.notice.textContent = text;
    el.notice.classList.add('on');
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => el.notice.classList.remove('on'), ms);
  }

  /** The level-up banner (levelUp.js), and a flash of the level bar. A new one starts both over. */
  function levelUp(banner) {
    ignoredKey = '';
    el.lvlTitle.textContent = banner.title;
    el.lvlDetail.textContent = banner.detail;
    el.lvlDetail.hidden = !banner.detail;
    el.lvlup.style.setProperty('--d', `${BANNER_SECONDS}s`);
    el.lvlup.classList.remove('on');
    el.level.classList.remove('flash');
    void el.lvlup.offsetWidth; // restart the animations
    el.lvlup.classList.add('on');
    el.level.classList.add('flash');
  }

  function showMenu(mode, death = null) {
    el.menu.hidden = false;
    el.death.hidden = mode !== 'dead' || !death;
    el.play.textContent = mode === 'dead' ? 'Respawn' : 'Play';
    if (death && mode === 'dead') {
      el.deathBy.textContent = death.by;
      el.deathStats.innerHTML = [['Score', death.score.toLocaleString('en-US')], ['Level', death.level], ['Time alive', formatTime(death.aliveFor)], ['Tanks destroyed', death.kills]]
        .map(([label, value]) => `<div><span>${label}</span><b>${esc(value)}</b></div>`).join('');
    }
    setTimeout(() => { if (!el.menu.hidden) el.name.focus({ preventScroll: true }); }, 30);
  }
  function hideMenu() { el.menu.hidden = true; el.name.blur(); }

  function setSettings(values) {
    for (const input of shadow.querySelectorAll('[data-set]')) {
      const value = values[input.dataset.set];
      if (input.type === 'checkbox') input.checked = Boolean(value); else input.value = String(value);
    }
  }

  function setStatus({ playing, fps, autofire, zoom }) {
    set('playing', playing, v => { el.playing.textContent = `${v} playing ${GAME_NAME} | Blockyland Mod`; });
    set('mode', `${autofire}|${zoom}`, () => { el.mode.textContent = `auto-fire ${autofire ? 'on' : 'off'} · zoom ${Math.round(100 / zoom)}%`; });
    set('fps', fps, v => { el.fps.textContent = `${v} fps · local · 0 ms`; });
  }

  function resize(width, height) {
    const s = Math.max(0.55, Math.min(1.15, Math.min(height / 980, width / 1500)));
    root.style.setProperty('--s', s.toFixed(3));
  }

  return {
    root, setPlayer, ignoreUpgrades, setLeaderboard, addChat, ageChat, setMaze, drawMinimap, notice, levelUp, showMenu, hideMenu,
    setSettings, setStatus, resize,
    showSettings(on) { el.settings.hidden = !on; },
    focusChat() { el.chat.focus({ preventScroll: true }); },
    blurChat() { el.chat.blur(); },
    takeChat() { const text = el.chat.value; el.chat.value = ''; return text; },
    get name() { return el.name.value; },
    set name(value) { el.name.value = value; },
    get menuOpen() { return !el.menu.hidden; },
    get settingsOpen() { return !el.settings.hidden; },
    get chatFocused() { return shadow.activeElement === el.chat; },
    get nameFocused() { return shadow.activeElement === el.name; },
    /** True when a pointer event is on the interface rather than the battlefield. */
    // Only the interface's own controls take pointer events; the labels canvas and the corners let them through.
    owns(event) { const first = event.composedPath?.()[0]; return Boolean(first && root.contains(first)); },
    dispose() { clearTimeout(noticeTimer); },
  };
}
