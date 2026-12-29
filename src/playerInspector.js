// The Player Inspector page (player-inspector.html): the game's own Player -- its model in the player's skin, its armour,
// what it holds and every pose (player.js poseBody, playerPose.js, playerHands.js) -- on a small grass stage of the
// game's own blocks, doing whatever the buttons say, and the showcase of src/playerShowcase.js: every behaviour of the
// player checked against Minecraft Java, one view at a time.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { loadTextures } from './structureInspectorWorldView.js';
import { createBlockGeometry } from './blockGeometry.js';
import { ItemVisuals } from './itemVisuals.js';
import { BLOCKS } from './blocks.js';
import { StatusBars, buildBar, drawBar } from './statusBars.js';
import { stageBars, BAR_EFFECTS } from './statusBarScenarios.js';
import { playerScenarios, runPlayerShowcase, showcasePlayer, stepView, inspectorView, PLAYER_ACTIONS, HAND_ITEMS, ARMOUR_SETS } from './playerShowcase.js';

// The game's health and hunger bars (statusBars.js), under the player.
const bars = new StatusBars();

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 200);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.outputColorSpace = THREE.SRGBColorSpace;
$('view').append(renderer.domElement);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.target.set(0, 1, 0);
camera.position.set(3.4, 2.3, 3.8);
scene.background = new THREE.Color(0x8fbcff);
scene.fog = new THREE.Fog(0x8fbcff, 30, 70);
scene.add(new THREE.HemisphereLight(0xffffff, 0x5a6577, 2.0));
const sun = new THREE.DirectionalLight(0xffffff, 1.6);
sun.position.set(6, 10, 4);
scene.add(sun);

// The game's own player, in third person on the stage.
const player = showcasePlayer();
scene.add(player.model);

// The stage: grass blocks, a bed to sleep in, water to swim in.
const stage = new THREE.Group();
scene.add(stage);
const bed = new THREE.Group();
bed.visible = false;
scene.add(bed);
const water = new THREE.Mesh(new THREE.BoxGeometry(9, 1.1, 9), new THREE.MeshLambertMaterial({ color: 0x3a6fd0, transparent: true, opacity: 0.45, depthWrite: false }));
water.position.set(0, 0.55, 0);
water.renderOrder = 2;
water.visible = false;
scene.add(water);

async function buildStage() {
  const textures = await loadTextures();
  // The game's own item pictures and blocks, for what the player holds; the hands are drawn again with them.
  player.game = { entities: { itemVisuals: new ItemVisuals(textures) } };
  for (const slot of Object.values(player.model.userData.hands ?? {})) slot.userData.placed = false;
  const material = textures.lightMaterial.clone();
  material.vertexColors = true;
  material.alphaTest = 0.2;
  const block = (id, state = {}) => new THREE.Mesh(createBlockGeometry(id, textures, state), material);
  for (let x = -4; x <= 4; x++) for (let z = -4; z <= 4; z++) {
    const grass = block(BLOCKS.GRASS_BLOCK);
    grass.position.set(x - 0.5, -1, z - 0.5);
    stage.add(grass);
  }
  // A red bed heading west (-X), where the sleeper's head lies: its foot at x 0..1, its head at x -1..0.
  const foot = block(BLOCKS.RED_BED_FOOT, { dir: 1 }), head = block(BLOCKS.RED_BED_HEAD, { dir: 1 });
  foot.position.set(0, 0, -0.5);
  head.position.set(-1, 0, -0.5);
  bed.add(foot, head);
}

// --- Choices ---

const choice = { action: params.get('action') || 'walk', main: 'iron_sword', off: '', armour: '', trim: false, pitch: 0 };
const state = { t: 0, pinned: null, run: null, results: null };

for (const action of PLAYER_ACTIONS) {
  const b = document.createElement('button');
  b.textContent = action.label;
  b.dataset.action = action.id;
  b.onclick = () => { choice.action = action.id; state.pinned = null; restart(); };
  $('action-buttons').append(b);
}
for (const select of [$('main-hand'), $('off-hand')]) for (const item of HAND_ITEMS) select.append(new Option(item.label, item.value));
for (const material of ARMOUR_SETS) $('armour').append(new Option(material[0].toUpperCase() + material.slice(1), material));
$('main-hand').value = choice.main;
$('main-hand').onchange = () => { choice.main = $('main-hand').value; state.pinned = null; };
$('off-hand').onchange = () => { choice.off = $('off-hand').value; state.pinned = null; };
$('armour').onchange = () => { choice.armour = $('armour').value; state.pinned = null; };
$('trim').onchange = () => { choice.trim = $('trim').checked; state.pinned = null; };
$('pitch').oninput = () => { choice.pitch = Number($('pitch').value); state.pinned = null; };

for (const [label, value] of BAR_EFFECTS) $('effect').append(new Option(label, value));
$('effect').onchange = $('health').oninput = $('hunger').oninput = () => { state.pinned = null; };

/** Show the bars of the player as they are now: the showcase's case, or the page's own choices. */
function showBars(view, t, dt) {
  const own = { effects: $('effect').value ? $('effect').value.split(',') : [], health: Number($('health').value), hunger: Number($('hunger').value) };
  stageBars(player, state.run?.current || state.pinned ? view.bars ?? {} : own, t);
  bars.advance(dt);
  const look = bars.look(player);
  for (const [el, icons] of [[$('health-bar'), look.hearts], [$('hunger-bar'), look.food]]) {
    if (el.children.length !== icons.length) buildBar(el, icons.length);
    drawBar(el, icons);
  }
}

function restart() { state.t = 0; player.showcase.angle = 0; }

/** What the player is doing now: the showcase's scenario, a result clicked, or the page's own choices. */
function currentView() {
  const scenario = state.run?.current?.scenario ?? state.pinned;
  if (scenario) return { view: scenario.view, given: [] };
  return inspectorView(choice);
}

// --- What is seen ---

const label = (value) => HAND_ITEMS.find((i) => i.value === String(value ?? ''))?.label ?? (value === null || value === undefined ? 'Nothing' : String(value));

function renderSummary({ view, given }) {
  const s = player.bodyState ?? {};
  const action = PLAYER_ACTIONS.find((a) => a.id === choice.action);
  const speed = view.move ? player.selectBaseSpeed() : 0;
  $('summary').textContent = [
    `speed: ${speed.toFixed(3)} m/s${view.move ? ' (the game\'s own, for this)' : ''}`,
    `stride swing: ${(s.swing ?? 0).toFixed(2)} (Java: 4 x blocks a tick, at most 1)`,
    `right hand: ${label(view.main)} -- ${s.rightArmPose ?? 'empty'} pose`,
    `left hand: ${label(view.off)} -- ${s.leftArmPose ?? 'empty'} pose`,
    `armour: ${view.armour === 'cycle' ? 'every kind in turn' : view.armour || 'none'}${view.trim ? ' (trimmed)' : ''}`,
    `looking: ${(view.pitch ?? 0).toFixed(2)} rad ${(view.pitch ?? 0) > 0 ? 'up' : (view.pitch ?? 0) < 0 ? 'down' : 'ahead'}`,
  ].join('\n');
  $('status').textContent = given.length ? `Given ${given.join(' and ')}.` : '';
  for (const b of $('action-buttons').children) b.classList.toggle('on', !state.run && !state.pinned && b.dataset.action === choice.action);
  const current = state.run?.current, scenario = current?.scenario ?? state.pinned;
  $('badge').replaceChildren();
  const title = document.createElement('div');
  title.textContent = current ? `${current.index + 1}/${current.total} · ${scenario.title}` : scenario ? scenario.title : `${action?.label ?? 'Player'}${view.main !== null && view.main !== undefined ? ` · ${label(view.main)}` : ''}`;
  $('badge').append(title);
  if (scenario) { const q = document.createElement('q'); q.textContent = scenario.rule; $('badge').append(q); }
  window.__playerInspector = { view, bodyState: s, results: state.results, running: Boolean(state.run) };
}

// --- The showcase ---

function resultItem(scenario, result) {
  const li = document.createElement('li');
  li.className = result ? (result.ok ? 'ok' : 'fail') : '';
  li.dataset.id = scenario.id;
  const head = document.createElement('div');
  head.textContent = `${result ? (result.ok ? '✓' : '✗') : '…'} ${scenario.title}`;
  const q = document.createElement('q');
  q.textContent = scenario.rule;
  li.append(head, q);
  if (result) { const pre = document.createElement('pre'); pre.textContent = result.detail; li.append(pre); }
  li.onclick = () => { if (!state.run) { state.pinned = scenario; restart(); markCurrent(scenario.id); } };
  return li;
}
function markCurrent(id) { for (const li of $('showcase-results').children) li.classList.toggle('current', li.dataset?.id === id); }

const wait = (ms, run) => new Promise((resolve) => { const t0 = performance.now(); const step = () => (run.stopped || performance.now() - t0 >= ms ? resolve() : requestAnimationFrame(step)); step(); });

async function runShowcase() {
  if (state.run) return;
  const scenarios = playerScenarios(), run = { stopped: false, current: null };
  state.run = run;
  state.results = [];
  state.pinned = null;
  $('showcase').disabled = true;
  $('showcase-stop').disabled = false;
  $('showcase-results').replaceChildren();
  const status = $('showcase-status');
  status.className = 'running';
  let group = null;
  for (const [index, scenario] of scenarios.entries()) {
    if (run.stopped) break;
    run.current = { index, total: scenarios.length, scenario };
    restart();
    status.textContent = `Showing ${index + 1}/${scenarios.length}: ${scenario.title}`;
    if (scenario.group !== group) { group = scenario.group; const g = document.createElement('li'); g.className = 'group'; g.textContent = group; $('showcase-results').append(g); }
    const li = resultItem(scenario, null);
    $('showcase-results').append(li);
    markCurrent(scenario.id);
    li.scrollIntoView({ block: 'nearest' });
    // Long enough for a stride or two, a swing, a fall: then the same behaviour checked on a fresh player.
    await wait(scenario.view.armour === 'cycle' ? 10500 : 2800, run);
    const [result] = runPlayerShowcase([scenario.id]);
    state.results.push(result);
    li.replaceWith(resultItem(scenario, result));
    markCurrent(scenario.id);
  }
  const passed = state.results.filter((r) => r.ok).length;
  if (run.stopped) { status.className = 'skipped'; status.textContent = `Stopped after ${state.results.length}/${scenarios.length}: ${passed} passed.`; }
  else {
    status.className = passed === scenarios.length ? 'pass' : 'partial';
    status.textContent = `${passed}/${scenarios.length} player behaviours match Minecraft Java.${passed < scenarios.length ? ' Failed: ' + state.results.filter((r) => !r.ok).map((r) => r.title).join('; ') : ''}`;
  }
  state.run = null;
  $('showcase').disabled = false;
  $('showcase-stop').disabled = true;
  markCurrent(null);
}

$('showcase').onclick = () => runShowcase().catch(fail);
$('showcase-stop').onclick = () => { if (state.run) state.run.stopped = true; };
function fail(error) { $('status').textContent = `Error: ${error.message}`; console.error(error); }

function resize() {
  const w = $('view').clientWidth, h = $('view').clientHeight;
  renderer.setSize(w, h);
  camera.aspect = w / Math.max(1, h);
  camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe($('view'));
resize();

const clock = new THREE.Clock();
const followAt = new THREE.Vector3();
let summaryIn = 0;
renderer.setAnimationLoop(() => {
  const dt = Math.min(0.05, clock.getDelta());
  state.t += dt;
  const current = currentView();
  const { view } = current;
  stepView(player, view, state.t, dt);
  showBars(view, state.t, dt);
  water.visible = Boolean(view.swim);
  bed.visible = Boolean(view.sleep);
  // The camera keeps its angle and goes along with the player.
  if ($('follow').checked) {
    followAt.copy(player.position);
    followAt.y += view.sleep || view.swim ? 0.7 : view.sneak ? 0.85 : 1.0;
    const delta = followAt.sub(controls.target).multiplyScalar(Math.min(1, dt * 6));
    controls.target.add(delta);
    camera.position.add(delta);
  }
  controls.update();
  renderer.render(scene, camera);
  summaryIn -= dt;
  if (summaryIn <= 0) { renderSummary(current); summaryIn = 0.25; }
});

buildStage().then(() => { if (params.get('showcase') === '1') runShowcase().catch(fail); }).catch(fail);
