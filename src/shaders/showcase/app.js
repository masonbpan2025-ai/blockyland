// The showcase page: a gallery of scenes, and one scene live, where shaders and texture packs are compared. The page holds
// no taste of its own: every shader and pack gets the same scenes, the same moment, the same space.
import SHADERS from 'virtual:showcase-shaders';
import css from './style.css?inline';
import { Stage } from './stage.js';
import { SCENES, sceneById, pathAt, sway } from './scenes.js';
import { packIndex } from './packLoader.js';
import { SHADER_NAMES, PACK_KEYS, PACK_MAKERS, packOf, packName, sideName, hourName, hasQuality, benchRows, turned, median } from './stats.js';

const el = (tag, props = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'class') e.className = v; else if (k in e && k !== 'list' && k !== 'style') e[k] = v; else e.setAttribute(k, v);
  e.append(...kids.flat().filter(k => k != null && k !== false)); return e;
};
const $ = id => document.getElementById(id);
const TAGS = ['none', 'lightweight', ...Object.keys(SHADERS)], QUALITIES = ['low', 'medium', 'high'];
const made = TAGS.slice(2), firstPair = made.length > 1 ? made.slice(0, 2) : ['lightweight', made[0] ?? 'none'];
// what the page opens with: the two shaders side by side in the order of their names, on the textures a player has today
const state = {
  scene: null, mode: made.length > 1 ? 'two' : 'one', hour: 12, weather: 'clear', moving: true, along: 0, view: null, split: 50,
  a: { shader: firstPair[0], quality: 'medium', pack: 'game', off: {} }, b: { shader: firstPair[1], quality: 'medium', pack: 'game', off: {} },
  pictures: { shader: 'lightweight', pack: 'game' }, busy: false,
};
let packs = {}, stills = {}, last = 0, shown = 0, frames = 0, since = 0;
const stages = {};

// ---------- the page ----------
document.title = 'Shaders and textures, side by side';
document.head.append(el('style', { textContent: css }), el('meta', { name: 'viewport', content: 'width=device-width, initial-scale=1' }));
document.body.append(
  el('div', { id: 'gallery' },
    el('header', {}, el('h1', { textContent: 'Shaders and textures, side by side' }),
      el('p', { textContent: 'Eleven small worlds made of the game\u2019s own blocks. Open one to walk through it live, change the light, and compare any two shaders and texture packs on the same view.' }),
      el('div', { class: 'row', id: 'picture-choice' })),
    el('main', { id: 'cards' }),
    el('footer', {}, el('p', { id: 'about' }))),
  el('div', { id: 'live', hidden: true },
    el('nav', { id: 'top' },
      el('button', { id: 'back', textContent: 'All scenes', onclick: () => openGallery() }),
      el('select', { id: 'scene', ariaLabel: 'Scene', onchange: e => openScene(e.target.value) }, SCENES.map(s => el('option', { value: s.id, textContent: s.name }))),
      el('div', { class: 'tabs', id: 'modes', role: 'group', ariaLabel: 'What to show' }, [['one', 'One'], ['two', 'Two sides'], ['shaders', 'All shaders'], ['packs', 'All textures']].map(([m, t]) => el('button', { value: m, textContent: t, onclick: () => setMode(m) }))),
      el('button', { id: 'measure', textContent: 'Measure speed', onclick: () => openBench() }),
      el('button', { id: 'hide', textContent: 'Hide controls', title: 'H', onclick: () => toggleControls() })),
    el('div', { id: 'view', tabIndex: 0, ariaLabel: 'The scene. Drag to look round; W, A, S, D to walk; space to stop or start the camera.' },
      el('canvas', { id: 'canvas-a' }), el('canvas', { id: 'canvas-b', hidden: true }), el('div', { id: 'grid', hidden: true }),
      el('span', { class: 'label', id: 'label-a' }), el('span', { class: 'label', id: 'label-b', hidden: true }),
      el('div', { id: 'split', hidden: true }, el('input', { type: 'range', id: 'slider', min: 0, max: 100, step: .5, value: 50, ariaLabel: 'Where the two sides meet', oninput: e => setSplit(+e.target.value) }), el('i')),
      el('div', { id: 'loading', role: 'status', hidden: true }), el('div', { id: 'speed', ariaLive: 'off' })),
    el('div', { id: 'controls' },
      el('section', { id: 'side-a' }), el('section', { id: 'side-b' }),
      el('section', { id: 'world' }, el('h2', { textContent: 'Time and weather' }),
        el('label', { class: 'wide' }, el('span', { id: 'hour-name' }), el('input', { type: 'range', id: 'hour', min: 0, max: 23.95, step: .05, oninput: e => { state.hour = +e.target.value; showHour(); refreshGrid(); } })),
        el('div', { class: 'row' }, el('div', { class: 'tabs', id: 'weather', role: 'group', ariaLabel: 'Weather' }, [['clear', 'Clear'], ['rain', 'Rain']].map(([w, t]) => el('button', { value: w, textContent: t, onclick: () => { state.weather = w; restart(); mark('weather', w); refreshGrid(); } }))),
          el('button', { id: 'move', onclick: () => setMoving(!state.moving) }), el('button', { textContent: 'First view', onclick: () => { state.along = 0; state.view = null; setMoving(true); refreshGrid(); } })),
        el('p', { class: 'hint', textContent: 'Drag to look round. W, A, S, D, Q, E to move. Space stops the camera. [ and ] move the slider. H hides the controls. Esc goes back.' })))),
  el('dialog', { id: 'bench' }));

const mark = (id, value) => { for (const b of $(id).querySelectorAll('button')) b.setAttribute('aria-pressed', String(b.value === value)); };
const showHour = () => { $('hour-name').textContent = `Hour of the day: ${hourName(state.hour)}`; $('hour').value = state.hour; };
function shaderSelect(value, onchange, label) { return el('select', { ariaLabel: label, onchange: e => onchange(e.target.value) }, TAGS.map(t => el('option', { value: t, textContent: t === 'lightweight' ? 'Lightweight Shader (the game\u2019s today)' : SHADER_NAMES[t], selected: t === value }))); }
function packSelect(value, onchange, label) {
  const s = el('select', { ariaLabel: label, onchange: e => onchange(e.target.value) }, el('option', { value: 'game', textContent: packName('game') }));
  for (const tag of Object.keys(PACK_MAKERS)) {
    const group = el('optgroup', { label: PACK_MAKERS[tag] });
    for (const key of PACK_KEYS.filter(k => packOf(k).tag === tag)) group.append(el('option', { value: key, textContent: `${packName(key)}${packs[key] ? '' : ' (not ready)'}`, disabled: !packs[key] }));
    s.append(group);
  }
  s.value = value; return s;
}
function drawSide(k) {
  const side = state[k], two = state.mode === 'two', box = $(`side-${k}`); box.hidden = k === 'b' && !two;
  const grid = state.mode === 'shaders' || state.mode === 'packs', features = !grid && stages[k]?.shaderTag === side.shader ? stages[k].features : [];
  box.replaceChildren(...[el('h2', { textContent: two ? (k === 'a' ? 'Left side' : 'Right side') : 'Shown' }),
    state.mode === 'shaders' ? el('p', { class: 'hint', textContent: 'Every shader on this view, with these textures:' }) : el('label', {}, el('span', { textContent: 'Shader' }), shaderSelect(side.shader, v => { side.shader = v; change(k); }, 'Shader')),
    state.mode === 'shaders' || hasQuality(side.shader) ? el('label', {}, el('span', { textContent: 'Quality' }), el('select', { ariaLabel: 'Quality', onchange: e => { side.quality = e.target.value; change(k); } }, QUALITIES.map(q => el('option', { value: q, textContent: q[0].toUpperCase() + q.slice(1), selected: q === side.quality })))) : null,
    state.mode === 'packs' ? el('p', { class: 'hint', textContent: 'Every texture set on this view, with this shader.' }) : el('label', {}, el('span', { textContent: 'Textures' }), packSelect(side.pack, v => { side.pack = v; change(k); }, 'Textures')),
    features.length ? el('details', { open: Boolean(box.querySelector('details')?.open) }, el('summary', { textContent: 'Single effects' }), features.map(f => el('label', { class: 'check' }, el('input', { type: 'checkbox', checked: f.on, onchange: e => { (side.off[side.shader] ??= {})[f.id] = e.target.checked; stages[k].setFeature(f.id, e.target.checked); } }), f.label))) : null,
    two && k === 'b' ? el('button', { textContent: 'Swap sides', onclick: () => { [state.a, state.b] = [state.b, state.a]; change('a'); change('b'); } }) : null].filter(Boolean));
  $(`label-${k}`).textContent = sideName(side); $(`label-${k}`).hidden = grid || (k === 'b' && !two);
}

// ---------- the gallery ----------
const stillFile = (scene, { shader, pack }) => `${window.__SHOWCASE_DATA__ ?? 'data/'}stills/${shader}/${pack}/${scene}.jpg`;
function drawGallery() {
  const p = state.pictures, choices = Object.keys(stills);
  if (!choices.includes(`${p.shader}/${p.pack}`) && choices.length) [p.shader, p.pack] = choices[0].split('/');
  $('picture-choice').replaceChildren(el('span', { textContent: 'The pictures show' }), shaderSelect(p.shader, v => { p.shader = v; drawGallery(); }, 'Shader in the pictures'), packSelect(p.pack, v => { p.pack = v; drawGallery(); }, 'Textures in the pictures'));
  for (const o of $('picture-choice').querySelectorAll('select:last-child option')) if (choices.length && !choices.some(c => c.endsWith(`/${o.value}`))) o.disabled = true;
  $('cards').replaceChildren(...SCENES.map(s => el('button', { class: 'card', onclick: () => openScene(s.id) },
    choices.includes(`${p.shader}/${p.pack}`) ? el('img', { src: stillFile(s.id, p), alt: `${s.name}: ${sideName({ ...p, quality: 'medium' })}`, loading: 'lazy', width: 960, height: 540, onerror: e => e.target.replaceWith(el('span', { class: 'noimg', textContent: 'No picture here. Open it to see it live.' })) }) : el('span', { class: 'noimg', textContent: 'No picture yet. Open it to see it live.' }),
    el('strong', { textContent: s.name }), el('span', { textContent: s.shows }))));
  $('about').textContent = `Shaders here: ${TAGS.map(t => SHADER_NAMES[t]).join(', ')}. Each is drawn at the full size of the view${made.length ? ', at medium quality unless you choose another' : ''}.${packs['optimum-realism-64'] ? ' Optimum Realism 64x is by its own makers and may not be passed on: it is in one file, data/optimum-realism-64.js, which can be deleted.' : ''}`;
}
function openGallery() { state.scene = null; $('live').hidden = true; $('gallery').hidden = false; for (const s of Object.values(stages)) s.idle = true; drawGallery(); remember(); }

// ---------- one scene ----------
async function stage(k) {
  if (!stages[k]) { const s = new Stage($(`canvas-${k}`), SHADERS); stages[k] = s; s.ready = s.init(); $(`canvas-${k}`).addEventListener('webglcontextlost', e => { e.preventDefault(); notice('The graphics card stopped drawing. Reload the page, and choose smaller textures.'); }); }
  await stages[k].ready; return stages[k];
}
function notice(text) { $('loading').hidden = !text; $('loading').textContent = text ?? ''; }
let work = Promise.resolve();
/** Bring a side to what the state asks for. Changes wait for one another, and the newest wins. */
function change(k = 'a') {
  drawSide(k); remember(); const wish = {}; (change.wish ??= {})[k] = wish;
  work = work.then(async () => {
    if (change.wish[k] !== wish || !state.scene || (k === 'b' && state.mode !== 'two')) return;
    const side = { ...state[k] }, name = k === 'a' && state.mode !== 'two' ? '' : k === 'a' ? 'Left side: ' : 'Right side: ';
    notice(`${name}getting ready\u2026`); await new Promise(r => setTimeout(r));
    const s = await stage(k);
    if (state.mode === 'shaders' || state.mode === 'packs') { await fillGrid(); notice(null); return; }
    if (!await s.show(state.scene, side.pack, (what, f) => notice(`${name}${what === 'world' ? 'building the world' : `loading ${packName(side.pack)}`} ${Math.round(f * 100)}%`))) return;
    notice(`${name}starting ${SHADER_NAMES[side.shader]}\u2026`); await new Promise(r => setTimeout(r));
    dress(s, side); s.idle = false; restart(); drawSide(k); notice(null);
  }).catch(error => {
    const pack = state[k].pack; if (pack === 'game') { console.error(error); notice(`That did not work: ${error.message}`); return; }
    // the pack's files were taken away (or are broken): the game's own textures instead, and the label says so
    if (/is not there/.test(error.message)) { console.info(error.message); gone(pack); } else console.error(error);
    state[k].pack = 'game'; change(k).then(() => { const text = `${packName(pack)} could not be loaded. The game\u2019s own textures are shown.`; notice(text); setTimeout(() => { if ($('loading').textContent === text) notice(null); }, 5000); });
  });
  return work;
}
function gone(pack) { delete packs[pack]; }
function dress(s, side) { s.setShader(side.shader, { quality: side.quality }); for (const [id, on] of Object.entries(side.off?.[side.shader] ?? {})) if (s.features.find(f => f.id === id)?.on !== on) s.setFeature(id, on); }
/** All that is on screen, at one same moment. */
function restart() { shown = 10; frames = 0; since = performance.now() + 300; for (const s of Object.values(stages)) if (s.sceneId) s.restart(shown, state.weather); }
function openScene(id) {
  const s = sceneById(id); if (!s) return;
  state.scene = id; state.hour = s.hour; state.weather = s.weather; state.along = 0; state.view = null; state.moving = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  showScene();
}
function showScene() {
  $('gallery').hidden = true; $('live').hidden = false; $('scene').value = state.scene; showHour(); mark('weather', state.weather); const cold = sceneById(state.scene).biome.startsWith('snowy'), dry = sceneById(state.scene).biome === 'desert';
  const wet = $('weather').querySelector('[value=rain]'); wet.textContent = cold ? 'Snowfall' : dry ? 'Overcast' : 'Rain'; setMoving(state.moving); setMode(state.mode); $('view').focus({ preventScroll: true });
}
function setMode(m) {
  state.mode = m; mark('modes', m); const two = m === 'two', grid = m === 'shaders' || m === 'packs';
  $('canvas-b').hidden = $('split').hidden = !two; $('grid').hidden = !grid; $('canvas-a').hidden = grid; $('speed').hidden = grid;
  if (!two && stages.b) { stages.b.idle = true; stages.b.dropPack(); }
  if (grid) setMoving(false);
  setSplit(state.split); drawSide('a'); drawSide('b'); change('a'); if (two) change('b');
}
function setSplit(v) { state.split = Math.min(100, Math.max(0, v)); $('slider').value = state.split; $('split').style.setProperty('--at', `${state.split}%`); $('canvas-b').style.clipPath = `inset(0 0 0 ${state.split}%)`; const two = state.mode === 'two'; $('label-a').classList.toggle('faint', two && state.split < 4); $('label-b').classList.toggle('faint', state.split > 96); }
function setMoving(on) { state.moving = on; if (on) state.view = null; $('move').textContent = on ? 'Stop the camera' : 'Move the camera'; }
function toggleControls() { const off = $('live').classList.toggle('bare'); $('hide').textContent = off ? 'Show controls' : 'Hide controls'; }
const period = () => sceneById(state.scene).seconds;
function viewNow() { return state.view ?? pathAt(sceneById(state.scene).path, sway(state.along, period())); }
function size() { const r = $('view').getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 1.25); return [Math.max(2, Math.round(r.width * d)), Math.max(2, Math.round(r.height * d))]; }

function tick(now) {
  requestAnimationFrame(tick);
  if (!state.busy && state.scene && Object.values(stages).some(s => !s.idle && s.drain() > 2)) return; // let the graphics card catch up
  const dt = Math.min(.1, (now - last) / 1000 || 0); last = now;
  if (!state.scene || state.busy || document.hidden) return;
  walk(dt); if (state.moving) state.along += dt; shown += dt;
  const [w, h] = size(), view = viewNow(); let drew = false;
  for (const k of ['a', 'b']) {
    const s = stages[k]; if (!s?.sceneId || s.idle || s.sceneId !== state.scene || (k === 'b' && state.mode !== 'two') || (k === 'a' && $('canvas-a').hidden)) continue;
    s.setSize(w, h); s.frame(dt, view, state.hour, state.weather); drew = true;
    if (s.shaderTag !== 'none' && !s.shader.enabled && !s.told) { s.told = true; notice(`${SHADER_NAMES[s.shaderTag]} stopped with an error. The plain game is drawn instead.`); }
  }
  if (drew) { frames++; if (now - since > 500) { const fps = frames * 1000 / (now - since); frames = 0; since = now; showSpeed(fps); } }
}
function showSpeed(fps) {
  const time = k => { const s = stages[k]; return !s?.sceneId ? '\u2026' : !s.timer ? 'GPU time not available in this browser' : s.gpu.length > 12 ? `${median(s.gpu.slice(-60)).toFixed(1)} ms` : '\u2026'; };
  $('speed').textContent = state.mode === 'two' ? `${Math.round(fps)} frames a second with both sides drawn. GPU: left ${time('a')}, right ${time('b')}` : `${Math.round(fps)} frames a second. GPU: ${time('a')} a frame`;
}

// ---------- looking and walking ----------
const keys = new Set(); let drag = null;
function own() { if (!state.view) state.view = [...viewNow()]; if (state.moving) { const v = state.view; setMoving(false); state.view = v; } }
function angles(v) { const d = [v[3] - v[0], v[4] - v[1], v[5] - v[2]], l = Math.hypot(...d); return [Math.atan2(d[0], d[2]), Math.asin(d[1] / l)]; }
function look(yaw, pitch) { own(); const v = state.view, [a, b] = angles(v), y = a + yaw, p = Math.min(1.5, Math.max(-1.5, b + pitch)); v[3] = v[0] + Math.sin(y) * Math.cos(p) * 10; v[4] = v[1] + Math.sin(p) * 10; v[5] = v[2] + Math.cos(y) * Math.cos(p) * 10; }
function step(f, side, up) { own(); const v = state.view, [y, p] = angles(v), d = [Math.sin(y) * Math.cos(p) * f - Math.cos(y) * side, Math.sin(p) * f + up, Math.cos(y) * Math.cos(p) * f + Math.sin(y) * side]; for (let i = 0; i < 3; i++) { v[i] += d[i]; v[i + 3] += d[i]; } }
function walk(dt) { if (!keys.size) return; const n = k => +keys.has(k), s = 5 * dt * (keys.has('shift') ? 3 : 1), f = n('w') - n('s'), r = n('d') - n('a'), u = n('e') - n('q'); if (f || r || u) step(f * s, r * s, u * s); }
$('view').addEventListener('pointerdown', e => { if (e.target.id === 'slider' || $('canvas-a').hidden) return; drag = [e.clientX, e.clientY]; $('view').setPointerCapture(e.pointerId); $('view').focus({ preventScroll: true }); });
$('view').addEventListener('pointermove', e => { if (!drag) return; look((e.clientX - drag[0]) * .004, (e.clientY - drag[1]) * .004); drag = [e.clientX, e.clientY]; });
for (const n of ['pointerup', 'pointercancel']) $('view').addEventListener(n, () => { drag = null; });
$('view').addEventListener('wheel', e => { if ($('canvas-a').hidden) return; e.preventDefault(); step(-e.deltaY * .01, 0, 0); }, { passive: false });
addEventListener('keydown', e => {
  if (!state.scene || $('bench').open || e.ctrlKey || e.metaKey || e.altKey) return; const typing = /^(SELECT|INPUT)$/.test(e.target.tagName), k = e.key.toLowerCase();
  if (k === 'escape') { if ($('live').classList.contains('bare')) toggleControls(); else openGallery(); return; }
  if (typing && e.target.type !== 'range') return;
  if ('wasdqe'.includes(k) && k.length === 1) keys.add(k); else if (k === 'shift') keys.add(k); else if (k === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); setMoving(!state.moving); } else if (k === 'h') toggleControls(); else if (k === '[') setSplit(state.split - 5); else if (k === ']') setSplit(state.split + 5);
});
addEventListener('keyup', e => keys.delete(e.key.toLowerCase())); addEventListener('blur', () => keys.clear());

// ---------- all of them for one view ----------
/** One picture: the stage dressed so, wound to the same moment, drawn until everything that settles has settled. */
async function picture(s, { scene, shader, quality = 'medium', pack = 'game', off, hour, weather, view, width, height, settle = 24 }, progress) {
  await s.show(scene, pack, progress); dress(s, { shader, quality, off }); s.setSize(width, height); s.restart(10, weather);
  for (let i = 0; i < settle; i++) { s.frame(1 / 30, view, hour, weather); if (i % 6 === 5) await new Promise(r => setTimeout(r)); }
  return s.canvas;
}
async function fillGrid() {
  const s = await stage('a'), side = state.a, view = [...viewNow()], list = state.mode === 'shaders' ? TAGS.map(shader => ({ ...side, shader })) : [...PACK_KEYS.filter(k => packs[k] && packOf(k).tag !== 'optimum-realism'), 'game', ...PACK_KEYS.filter(k => packs[k] && packOf(k).tag === 'optimum-realism')].map(pack => ({ ...side, pack }));
  // on a wide window all of them fit at once; on a narrow one they stand under each other
  const [w, h] = size(), narrow = innerWidth < 700, cols = list.length > 4 ? 3 : 2, rows = Math.ceil(list.length / cols), scale = w / $('view').clientWidth, width = Math.round(narrow ? w : Math.min(w / cols - 6 * scale, (h / rows - 6 * scale) * 16 / 9)), height = Math.round(width * 9 / 16); state.busy = true;
  const cells = list.map(one => { const c = el('canvas', { width, height, style: `width:${width / scale}px` }); return el('button', { class: 'cell', title: 'Open this one live', onclick: () => { if (state.busy) return; Object.assign(state.a, { shader: one.shader, pack: one.pack }); setMode('one'); } }, c, el('span', { textContent: sideName(one) })); }); $('grid').style.gridTemplateColumns = narrow ? '' : `repeat(${cols}, auto)`; $('grid').replaceChildren(...cells);
  try { for (const [i, one] of list.entries()) { notice(`Drawing ${sideName(one)}\u2026`); await new Promise(r => setTimeout(r)); let from; try { from = await picture(s, { ...one, scene: state.scene, hour: state.hour, weather: state.weather, view, width, height }); } catch (error) { if (!/is not there/.test(error.message)) throw error; gone(one.pack); cells[i].disabled = true; cells[i].lastChild.textContent = `${packName(one.pack)}: its files are not here`; continue; }
    cells[i].firstChild.getContext('2d').drawImage(from, 0, 0); } } finally { state.busy = false; }
}
let later = 0; function refreshGrid() { if (state.mode !== 'shaders' && state.mode !== 'packs') return; clearTimeout(later); later = setTimeout(() => change('a'), 250); }

// ---------- speed ----------
/**
 * Every entry ('none', 'lightweight', 'fable:medium' ...) on the same path at a held render scale, in turns, `rounds` times.
 * GPU time is a timer query round the drawing; without one, the time until a pixel of the frame can be read back.
 */
async function bench({ entries = TAGS.map(t => hasQuality(t) ? `${t}:medium` : t), scene = state.scene ?? 'village', pack = 'game', hour, weather, width = 1920, height = 1080, rounds = 4, warm = 16, count = 45 } = {}, tell = () => {}) {
  const s = await stage('a'), sc = sceneById(scene); hour ??= sc.hour; weather ??= sc.weather; state.busy = true; const times = Object.fromEntries(entries.map(e => [e, Array.from({ length: rounds }, () => [])])), walls = structuredClone(times), faults = {};
  try {
    await s.show(scene, pack); s.setRenderScale(1); s.setSize(width, height); const gl = s.renderer.getContext(), px = new Uint8Array(4); let n = 0;
    for (let r = 0; r < rounds; r++) for (const e of turned(entries, r)) {
      const [shader, quality = 'medium'] = e.split(':'); tell(`Round ${r + 1} of ${rounds}: ${SHADER_NAMES[shader]}${hasQuality(shader) ? `, ${quality}` : ''}`, n++ / (rounds * entries.length));
      while (gl.getError() && !gl.isContextLost()); // an earlier entry's
      s.setShader(shader, { quality }); s.restart(10, weather); let from = performance.now();
      for (let i = -warm; i < count; i++) {
        if (i === 0) { await owed(s, 0); s.queryTag = `${e}#${r}`; s.gpu.length = 0; from = performance.now(); }
        const t = performance.now(); s.frame(1 / 30, pathAt(sc.path, Math.max(0, i) / count), hour, weather);
        if (!s.timer) { gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); if (i >= 0) times[e][r].push(performance.now() - t); }
        await new Promise(requestAnimationFrame); await owed(s, 1); // never ahead of the graphics card: each frame is timed alone
        if (i > 0) walls[e][r].push(performance.now() - from); from = performance.now();
      }
      if (s.timer) { await owed(s, 0); times[e][r].push(...s.gpu); }
      if (gl.getError()) faults[e] = true; // something of it was not drawn, so its time is not the time of its picture
      if (shader !== 'none' && !s.shader.enabled) throw new Error(`${SHADER_NAMES[shader]} stopped with an error`);
    }
    const rows = benchRows(times, entries.includes('lightweight') ? 'lightweight' : entries[0]); for (const row of rows) { row.frame = median(walls[row.entry].flat()); row.fault = Boolean(faults[row.entry]); }
    return { gpu: s.gpuName, timer: Boolean(s.timer), scene, pack, hour, weather, width, height, rounds, count, rows };
  } finally { s.queryTag = undefined; s.gpu.length = 0; state.busy = false; }
}
/** Wait until the graphics card owes at most `n` frames (two seconds at the longest). */
async function owed(s, n) { const t = performance.now(); while (s.drain() > n && performance.now() - t < 2000) await new Promise(requestAnimationFrame); }
function openBench() {
  const d = $('bench'), say = el('p', { role: 'status' }), bar = el('progress', { max: 1, value: 0 }), out = el('div'); let quality = 'medium';
  const go = el('button', { textContent: 'Start', onclick: async () => {
    go.disabled = true; bar.hidden = false; out.replaceChildren();
    try {
      const list = TAGS.flatMap(t => hasQuality(t) ? (quality === 'all' ? QUALITIES.map(q => `${t}:${q}`) : [`${t}:${quality}`]) : [t]), r = await bench({ entries: list, scene: state.scene, pack: state.a.pack, hour: state.hour, weather: state.weather }, (t, f) => { say.textContent = t; bar.value = f; });
      say.textContent = `Measured on: ${r.gpu}`; out.replaceChildren(el('table', {}, el('thead', {}, el('tr', {}, ['Shader', 'GPU time a frame', 'Slowest 5 in 100 over', 'Against the Lightweight Shader'].map(t => el('th', { textContent: t })))), el('tbody', {}, r.rows.map(w => { const [t, q] = w.entry.split(':'); return el('tr', {}, el('th', { textContent: SHADER_NAMES[t] + (q ? `, ${q}` : '') }), el('td', { textContent: `${w.ms.toFixed(1)} ms` }), el('td', { textContent: `${w.slow.toFixed(1)} ms` }), el('td', { textContent: w.fault ? 'Does not count: part of its picture failed to draw' : `${w.ratio.toFixed(2)} times (${w.low.toFixed(2)} to ${w.high.toFixed(2)})` })); }))),
        el('p', { class: 'hint', textContent: `${r.width} by ${r.height}, ${r.rounds} rounds of ${r.count} frames each, in turns. ${r.timer ? 'The time is the graphics card\u2019s own.' : 'This browser has no GPU timer: the time is until the finished frame can be read back, which includes some of the processor\u2019s work.'} Other programs using the graphics card make every number larger.` }));
    } catch (error) { console.error(error); say.textContent = `The measurement stopped: ${error.message}`; }
    bar.hidden = true; go.disabled = false; go.textContent = 'Measure again'; change('a');
  } });
  bar.hidden = true; say.textContent = `Every shader moves along the same path in \u201c${sceneById(state.scene).name}\u201d with ${packName(state.a.pack)}, always drawn at 1920 by 1080. It takes about half a minute. Leave the page in front.`;
  d.replaceChildren(el('h2', { textContent: 'Measure speed' }), say, bar, out, el('div', { class: 'row' }, el('label', {}, el('span', { textContent: 'Quality' }), el('select', { onchange: e => { quality = e.target.value; } }, [['medium', 'Medium'], ['low', 'Low'], ['high', 'High'], ['all', 'All three (longer)']].map(([v, t]) => el('option', { value: v, textContent: t })))), go, el('button', { textContent: 'Close', onclick: () => { if (!go.disabled) d.close(); } }))); d.oncancel = e => { if (go.disabled) e.preventDefault(); }; d.showModal();
}

// ---------- the address remembers what is shown ----------
const pack1 = s => [s.shader, s.quality, s.pack].join('.');
function remember() { try { history.replaceState(null, '', state.scene ? `#${new URLSearchParams({ scene: state.scene, mode: state.mode, a: pack1(state.a), b: pack1(state.b) })}` : location.pathname); } catch { /* a page from disk in some browsers */ } }
function recall() {
  const q = new URLSearchParams(location.hash.slice(1)); if (!sceneById(q.get('scene'))) return false;
  for (const k of ['a', 'b']) { const [shader, quality, pack] = (q.get(k) ?? '').split('.'); if (TAGS.includes(shader)) state[k].shader = shader; if (QUALITIES.includes(quality)) state[k].quality = quality; if (packs[pack]) state[k].pack = pack; }
  if (['one', 'two', 'shaders', 'packs'].includes(q.get('mode'))) state.mode = q.get('mode'); openScene(q.get('scene')); return true;
}

// for shoot.mjs, bench.mjs and the checks
window.showcase = {
  state, stages, bench, tags: TAGS, scenes: SCENES.map(s => s.id), packs: () => Object.keys(packs), settled: () => work, change, setMode, openScene, openGallery, setSplit,
  /** A still as a JPEG address: { scene, shader, quality, pack, off, hour, weather, t, view, width, height }. */
  async still(o) { const s = sceneById(o.scene); state.busy = true; try { const c = await picture(await stage('a'), { shader: 'none', hour: s.hour, weather: s.weather, width: 1920, height: 1080, ...o, view: o.view ?? pathAt(s.path, o.t ?? s.still) }); return c.toDataURL(o.type ?? 'image/jpeg', .9); } finally { state.busy = false; } },
};
addEventListener('resize', () => refreshGrid());
packs = await packIndex(); stills = window.__SHOWCASE_STILLS__ ?? {};
if (!recall()) openGallery();
requestAnimationFrame(tick); window.showcase.ready = true;
