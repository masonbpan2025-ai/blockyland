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
import { dressed, hasLook, lookAt } from './trialLooks.js';
import { StatusBars, buildBar, drawBar } from './statusBars.js';
import { PLATE_WIDTH, drawPlate, plateHeight, playerRoles } from './playerPlate.js';
import { stageBars } from './statusBarScenarios.js';
import { LiveStage, PERSPECTIVES, nextPerspective, plainOf } from './liveStage.js';
import { effectDemo } from './effectDemos.js';
import { RIDES, VEHICLES } from './rides.js';
import { effectSight, applySight } from './effectView.js';
import { UNDERWATER_FOG, underwaterFogColor, underwaterVisibility } from './waterRules.js';
import { drawEffects, effectIcon } from './effectHud.js';
import { hasBars, numberRows, symbolsOf } from './inspectorHud.js';
import { PLAYER_EFFECTS } from './playerEffectScenarios.js';
import { HeldItemRenderer } from './heldItem.js';
import { playerScenarios, runPlayerShowcase, showcasePlayer, stepView, inspectorView, PLAYER_ACTIONS, HAND_ITEMS, ARMOUR_SETS, PATH_RADIUS } from './playerShowcase.js';
import { BOW_CYCLE } from './bowLook.js';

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
scene.fog = new THREE.Fog(0x8fbcff, 14, 24);
const ambient = new THREE.HemisphereLight(0xffffff, 0x5a6577, 2.0);
scene.add(ambient);
const sun = new THREE.DirectionalLight(0xffffff, 1.6);
sun.position.set(6, 10, 4);
scene.add(sun);

// The game's own player, in third person on the stage.
// Its own camera is the one P goes through the views of: the eyes, behind, in front.
const playerCamera = new THREE.PerspectiveCamera(70, 1, 0.1, 200);
const player = showcasePlayer({ camera: playerCamera });
scene.add(player.model);
// The same player moved by the game's own update, for the cases that need it (liveStage.js). Nobody plays either.
const live = new LiveStage({ scene });
live.player.camera = playerCamera;
live.once = true; // everything is shown one time, and Replay shows it again
// Beside it, the same player without the effect, or doing it the other way: what a case compares with.
const beside = new LiveStage({ scene });
beside.once = true;
beside.group.visible = false;
let hands = null; // the first person's hands and shield (heldItem.js), once the textures are in
renderer.autoClear = false;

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

let drawing = null; // the game's textures and block material, once they are in

/** The blocks that stand on a stage: landmarks, a wall, a block being mined and its cracks. */
const crack = new WeakMap();
function drawBlocks(on) {
  if (!drawing) return;
  const drawn = on.drawn ??= new Map();
  // A trial spawner looks by what it is doing (trialLooks.js).
  const states = on.world.trialStates, sign = (key, id) => (states?.has(key) ? `${id} ${JSON.stringify(states.get(key))}` : id);
  for (const [key, mesh] of drawn) if (sign(key, on.blocks.get(key)) !== mesh.userData.block) { mesh.removeFromParent(); mesh.geometry.dispose(); drawn.delete(key); }
  for (const [key, id] of on.blocks) {
    if (drawn.has(key)) continue;
    const textures = states?.has(key) && hasLook(id) ? dressed(drawing.textures, lookAt(on.world, id, ...key.split(',').map(Number))) : drawing.textures;
    const mesh = new THREE.Mesh(createBlockGeometry(id, textures, {}), id === BLOCKS.COBWEB ? drawing.web : drawing.material);
    mesh.userData.block = sign(key, id);
    mesh.position.set(...key.split(',').map(Number));
    on.group.add(mesh);
    drawn.set(key, mesh);
  }
  if (!crack.has(on)) { const mesh = new THREE.Mesh(new THREE.BoxGeometry(1.004, 1.004, 1.004)); on.group.add(mesh); crack.set(on, mesh); }
  const mesh = crack.get(on), m = on.mining, look = m && m.wait <= 0 && m.progress > 0 ? drawing.textures.destroyMaterials[Math.min(9, Math.floor(m.progress * 10))] : null;
  mesh.visible = Boolean(look);
  if (look) { mesh.material = look; mesh.position.set(m.x + 0.5, m.y + 0.5, m.z + 0.5); }
}

/** Over a player's head, in a comparison: which of the two it is, and its own health and hunger (playerPlate.js). */
const icons = new Image();
icons.src = '/assets/gui/icons.png';
function plateOver(on, role, label, dt) {
  if (!role) { if (on.plate) on.plate.sprite.visible = false; return; }
  on.plateBars.advance(dt);
  const look = hasBars(on.player) ? on.plateBars.look(on.player) : null, height = plateHeight(look), sheet = icons.complete && icons.naturalWidth ? icons : null;
  if (on.plate?.height !== height) {
    if (on.plate) { on.plate.sprite.removeFromParent(); on.plate.map.dispose(); on.plate.sprite.material.dispose(); }
    const canvas = document.createElement('canvas');
    canvas.width = PLATE_WIDTH;
    canvas.height = height;
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map, depthTest: false, fog: false }));
    sprite.center.set(0.5, 0);
    sprite.scale.set(PLATE_SIZE, PLATE_SIZE * height / PLATE_WIDTH, 1);
    sprite.renderOrder = 5;
    on.group.add(sprite);
    on.plate = { canvas, map, sprite, height, key: '' };
  }
  const { plate } = on, key = JSON.stringify([role, label, look, Boolean(sheet)]);
  if (plate.key !== key) { plate.key = key; drawPlate(plate.canvas.getContext('2d'), { role, label, look, sheet }); plate.map.needsUpdate = true; }
  plate.sprite.visible = true;
  plate.sprite.position.copy(on.player.position).y += 2.1;
}

async function buildStage() {
  const textures = await loadTextures();
  // The game's own item pictures and blocks, for what the player holds; the hands are drawn again with them.
  const itemVisuals = new ItemVisuals(textures);
  player.game = { ...player.game, entities: { itemVisuals } };
  live.setVisuals(itemVisuals);
  beside.setVisuals(itemVisuals);
  hands = new HeldItemRenderer(playerCamera, textures);
  resize();
  for (const slot of Object.values(player.model.userData.hands ?? {})) slot.userData.placed = false;
  const material = textures.lightMaterial.clone();
  material.vertexColors = true;
  material.alphaTest = 0.2;
  drawing = { textures, material, web: Object.assign(material.clone(), { side: THREE.DoubleSide }) };
  const block = (id, state = {}) => new THREE.Mesh(createBlockGeometry(id, textures, state), material);
  // Wide enough that the player's own eyes see a field, not an edge: one mesh, many places.
  const R = 24, side = 2 * R + 1, grass = new THREE.InstancedMesh(createBlockGeometry(BLOCKS.GRASS_BLOCK, textures, {}), material, side * side), place = new THREE.Matrix4();
  for (let i = 0; i < side * side; i++) grass.setMatrixAt(i, place.makeTranslation(i % side - R - 0.5, -1, Math.floor(i / side) - R - 0.5));
  grass.frustumCulled = false;
  stage.add(grass);
  // A red bed heading west (-X), where the sleeper's head lies: its foot at x 0..1, its head at x -1..0.
  const foot = block(BLOCKS.RED_BED_FOOT, { dir: 1 }), head = block(BLOCKS.RED_BED_HEAD, { dir: 1 });
  foot.position.set(0, 0, -0.5);
  head.position.set(-1, 0, -0.5);
  bed.add(foot, head);
}

// --- Choices ---

const choice = { action: params.get('action') || 'walk', main: 'iron_sword', off: '', armour: '', trim: false, pitch: 0, mode: 'survival' };
const state = { t: 0, pinned: null, demo: null, run: null, view: null, casePerspective: undefined, live: null, play: null, results: new Map() };
const look = { yaw: 0, pitch: 0 }; // how far the viewer has turned the player's own eyes
const effects = new Map(); // the effect switched on, and its level: one at most

for (const action of PLAYER_ACTIONS) {
  const b = document.createElement('button');
  b.textContent = action.label;
  b.dataset.action = action.id;
  b.onclick = () => {
    choice.action = action.id;
    own();
    // An action that shows what it does starts where that is plain to see: eating with half the hunger.
    const start = DOING[action.id]?.start ?? {};
    $('health').value = start.health ?? 20;
    $('hunger').value = start.hunger ?? 20;
    restart();
  };
  $('action-buttons').append(b);
}
for (const select of [$('main-hand'), $('off-hand')]) for (const item of HAND_ITEMS) select.append(new Option(item.label, item.value));
for (const material of ARMOUR_SETS) $('armour').append(new Option(material[0].toUpperCase() + material.slice(1), material));
$('main-hand').value = choice.main;
$('main-hand').onchange = () => { choice.main = $('main-hand').value; own(); };
$('off-hand').onchange = () => { choice.off = $('off-hand').value; own(); };
$('armour').onchange = () => { choice.armour = $('armour').value; own(); };
$('trim').onchange = () => { choice.trim = $('trim').checked; own(); };
$('pitch').oninput = () => { choice.pitch = Number($('pitch').value); own(); };

$('health').oninput = $('hunger').oninput = () => own();
// Creative has no health and no hunger to set.
const showSliders = () => { $('bar-sliders').hidden = choice.mode === 'creative'; };
$('mode').onchange = () => { choice.mode = $('mode').value; showSliders(); own(); };
$('replay').onclick = () => restart();
/** Back from a run, a case or a demonstration to the page's own choices. */
function own() {
  endRun();
  state.pinned = state.demo = null;
  markCurrent(null);
  // The scenarios shown before are plain again; only the one shown last is green or red.
  for (const li of $('showcase-results').children) li.classList.remove('ok', 'fail');
}

// What can be ridden, and how: shown with Ride.
for (const { name, need, how, here } of RIDES) {
  const li = document.createElement('li'), title = document.createElement('b'), needs = document.createElement('div'), text = document.createElement('div'), game = document.createElement('small');
  title.textContent = name;
  needs.textContent = `Needs: ${need[0].toLowerCase()}${need.slice(1)}`;
  text.textContent = how;
  game.textContent = here === 'yes' ? '✓ In this game' : '✗ Not to be ridden in this game yet';
  li.append(title, needs, text, game);
  $('ride-list').append(li);
}
$('ride-vehicles').textContent = VEHICLES;

// The effects, at the level chosen: one at a time, so that a showcase shows that effect and nothing else (in the game a
// player holds up to three: player.js). A new one takes the place of the one before; the one that is on is switched off
// when clicked, and its symbol goes. Replay shows it again.
function showEffects() {
  for (const b of $('effect-buttons').children) b.classList.toggle('on', effects.has(b.dataset.effect));
  $('effect-note').textContent = [...effects].map(([id, level]) => { const e = PLAYER_EFFECTS.find((x) => x.id === id); return `${e.name} ${'I'.repeat(level).replace('IIII', 'IV')}: ${e.note}`; }).join('\n');
  if (!effects.size) $('effect-note').textContent = 'None. One can be in use at a time: it shows what it does, once, and works on the player for real. A new one takes its place.';
}
for (const effect of PLAYER_EFFECTS) {
  const b = document.createElement('button');
  const symbol = document.createElement('img');
  symbol.src = effectIcon(effect.id);
  symbol.alt = '';
  b.append(symbol, effect.name);
  b.dataset.effect = effect.id;
  b.title = effect.note;
  if (!effect.works) b.className = 'idle';
  b.onclick = () => {
    const on = effects.has(effect.id);
    own();
    effects.clear();
    if (!on) {
      effects.set(effect.id, Number($('effect-level').value));
      showDemo(effect.id);
    }
    showEffects();
  };
  $('effect-buttons').append(b);
}
/** Play what an effect does, step by step (effectDemos.js). */
function showDemo(id) { state.pinned = null; state.demo = { rule: PLAYER_EFFECTS.find((e) => e.id === id).note, ...effectDemo(id, effects.get(id)) }; restart(); }
$('effect-level').onchange = () => { const shown = state.demo?.effect[0]; own(); for (const id of effects.keys()) effects.set(id, Number($('effect-level').value)); if (effects.has(shown)) showDemo(shown); showEffects(); };
/** Back to no effect at all. */
function clearEffects() { own(); effects.clear(); showEffects(); }
$('effect-clear').onclick = clearEffects;
showEffects();

// --- The view: the page's free camera, or one of the player's own, which P goes through as F5 does in the game ---

/** The view now: a case's own, until P or a button changes it; null is the free camera. */
const perspective = () => (state.casePerspective !== undefined ? state.casePerspective : state.view);
function setPerspective(value) { state.view = value; state.casePerspective = undefined; look.yaw = look.pitch = 0; }
[['Free camera', null], ...PERSPECTIVES.map((name, i) => [name, i])].forEach(([name, value]) => {
  const b = document.createElement('button');
  b.textContent = name;
  b.dataset.perspective = String(value);
  b.onclick = () => setPerspective(value);
  $('view-buttons').append(b);
});
// P, wherever the page's focus is. (The game's own key is F5; in a browser page that reloads it.)
window.addEventListener('keydown', (e) => {
  if (e.code !== 'KeyP' || e.ctrlKey || e.altKey || e.metaKey) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  if (!e.repeat) setPerspective(nextPerspective(perspective()));
}, true);

// Drag to look around, in every view. The free camera orbits (OrbitControls). In first person the drag turns the eyes;
// from behind or in front it lets the camera go from where it is. Caught first, so that the same drag then orbits.
let turning = null;
renderer.domElement.addEventListener('pointerdown', (e) => {
  const from = perspective();
  if (from === null) return;
  if (from === 0) { turning = { id: e.pointerId, x: e.clientX, y: e.clientY }; renderer.domElement.setPointerCapture?.(e.pointerId); return; }
  controls.target.copy(active().position).y += 1;
  // The free camera sees a narrower angle: as far back as shows the player at the same size.
  camera.position.copy(playerCamera.position).sub(controls.target).multiplyScalar(Math.tan(THREE.MathUtils.degToRad(35)) / Math.tan(THREE.MathUtils.degToRad(25))).add(controls.target);
  if (state.casePerspective !== undefined) state.casePerspective = null; else state.view = null;
  controls.enabled = true;
  controls.update();
}, true);
renderer.domElement.addEventListener('pointermove', (e) => {
  if (turning?.id !== e.pointerId) return;
  look.yaw -= (e.clientX - turning.x) * 0.005;
  look.pitch = Math.max(-1.5, Math.min(1.5, look.pitch - (e.clientY - turning.y) * 0.005));
  turning.x = e.clientX;
  turning.y = e.clientY;
});
for (const type of ['pointerup', 'pointercancel']) renderer.domElement.addEventListener(type, (e) => { if (turning?.id === e.pointerId) turning = null; });

/** Show the bars of the player as they are now: the showcase's case, or the page's own choices. */
function showBars(view, t, dt) {
  const player = active();
  const chosen = { effects: [...effects.keys()], health: Number($('health').value), hunger: Number($('hunger').value) };
  if (!view.live) stageBars(player, state.run?.current || state.pinned ? view.bars ?? {} : chosen, t);
  bars.advance(dt);
  const icons = bars.look(player);
  for (const [el, list] of [[$('health-bar'), icons.hearts], [$('hunger-bar'), icons.food]]) {
    if (el.children.length !== list.length) buildBar(el, list.length);
    drawBar(el, list);
  }
  // The bubbles of air, over the hunger bar while under water.
  const air = $('air-bar'), breath = player.breath ?? 15;
  if (!air.children.length) for (let i = 0; i < 10; i++) air.append(document.createElement('span'));
  air.style.visibility = view.live?.water && breath < 15 ? 'inherit' : 'hidden';
  for (const [i, bubble] of [...air.children].entries()) bubble.style.opacity = i < Math.ceil(breath / 1.5) ? 1 : 0;
  // Creative and Spectator have no health, hunger or experience, as in the game.
  // Two players have theirs over their heads; these are for the view through one's own eyes.
  $('bars').style.visibility = !hasBars(player) || (choice.mode === 'creative' && state.play.from === ownSource) || (state.play.compare && perspective() !== 0) ? 'hidden' : 'visible';
  drawEffects($('effect-hud'), symbolsOf({ playing: state.play.from, chosen: state.play.from === ownSource ? effects : null, player }));
}

/** Play it from the start. */
function restart() { state.play = null; }

/** The player on show: the live stage's, or the posed one. */
const active = () => (state.live ? live.player : player);

/**
 * What the "Doing" buttons are on the live stage, and what comes of them. Each is shown once and then stands
 * still: walking and sneaking once round, riding three times. What is not here (a bed) is only posed.
 */
const FORWARD = { KeyW: true }, ROUND = 2 * Math.PI * PATH_RADIUS, RIDE_LAP = 2 * Math.PI * 5 / 7.55;
const DOING = {
  stand: { live: { loop: 3 } },
  walk: { live: { circle: true, keys: () => FORWARD, loop: ROUND / 4.317 }, measure: ['speed', 'distance'] },
  sneak: { live: { circle: true, keys: () => ({ KeyW: true, ShiftLeft: true }), loop: ROUND / 1.295 }, measure: ['speed', 'distance'] },
  sprint: { live: { circle: true, saturation: 0, keys: () => ({ KeyW: true, ControlLeft: true }), loop: 16 }, compare: { withLabel: 'Sprinting', label: 'Walking', live: { keys: () => FORWARD } }, measure: ['speed', 'distance', 'hunger'], apart: 5.4 },
  jump: { live: { keys: (t) => ({ Space: t > 0.5 && t < 0.6 }), loop: 2 }, measure: ['height', 'peak'] },
  // The 15 seconds of air, then what drowning does.
  swim: { start: { hunger: 17 }, live: { circle: true, water: 3, height: 1, keys: () => ({ KeyW: true, ControlLeft: true }), loop: 21 }, measure: ['breath', 'health', 'speed'] },
  ride: { live: { ride: 'horse', circle: true, radius: 5, keys: () => FORWARD, loop: 3 * RIDE_LAP }, measure: ['speed', 'distance'] },
  attack: { live: { attack: true, target: 'zombie', loop: 5 }, measure: ['dealt'] },
  block: { start: { hunger: 17 }, live: { keys: () => ({ ShiftLeft: true }), arrows: { at: [1.5], damage: 5 }, loop: 3.5 }, compare: { withLabel: 'Shield up', label: 'No shield', live: {}, view: { off: null } }, measure: ['health'], apart: 2.6 },
  bow: { live: { shoot: true, shots: 1, target: 'zombie', targetAt: -7, loop: 4 }, measure: ['dealt'] },
  eat: { start: { hunger: 10 }, live: { saturation: 0, eat: 1, loop: 5 }, measure: ['hunger'] },
  fire: { start: { hunger: 17 }, live: { circle: true, fire: true, keys: () => FORWARD, loop: 11.5 }, measure: ['health'] },
  dead: { live: { die: 1.5, loop: 6 } },
};
let ownSource = { key: null };
/** The page's own choices, as something to play. */
function ownPlay() {
  const health = Number($('health').value), hunger = Number($('hunger').value), key = JSON.stringify([choice, [...effects], health, hunger]);
  if (ownSource.key === key) return ownSource;
  const { view, given } = inspectorView(choice), doing = DOING[choice.action];
  if (doing) {
    const { start, live: does, ...more } = doing;
    Object.assign(view, more, { live: { ...does, health, hunger, effects: [...effects], mode: choice.mode === 'creative' ? 'creative' : 'survival', hardcore: choice.mode === 'hardcore' } });
  }
  return ownSource = { key, given, steps: [{ view, seconds: view.sleep ? 6 : undefined }] };
}

/** What is to be played now: the showcase's case, one clicked, an effect's demonstration, or the page's own choices. */
const source = () => state.run?.current?.scenario ?? state.pinned ?? state.demo ?? ownPlay();
const stepsOf = (from) => from.steps ?? [{ view: from.view }];
/** How long a step takes that has no end of its own. */
const lasts = ({ view, seconds }) => seconds ?? (view.attack || view.live?.attack ? 0.75 : view.bow ? BOW_CYCLE - 0.05 : view.eat ? 1.6 : view.armour === 'cycle' && !view.live ? 10.5 : view.dead ? 1.9 : view.bars ? 4.5 : 6);

const PLATE_SIZE = 1.6; // blocks wide: two players stand 1.8 apart or more
function beginStep(play) {
  live.plateBars = new StatusBars();
  beside.plateBars = new StatusBars();
  const { view } = play.step = play.steps[play.index];
  play.t = state.t = 0;
  player.showcase.angle = 0;
  look.yaw = look.pitch = 0;
  state.casePerspective = view.perspective;
  state.live = view.live ? view : null;
  live.group.visible = Boolean(view.live);
  player.model.visible = !view.live;
  if (view.live) { live.begin(view); live.player.model.visible = true; }
  play.compare = view.live && view.compare ? view.compare : null;
  beside.group.visible = Boolean(play.compare);
  if (play.compare) {
    beside.begin(plainOf(view));
    beside.player.model.visible = true;
    beside.group.position.x = view.apart ?? 1.8;
  }
}

/** Go on with what is played by `dt`, once through its steps. */
function advance(dt) {
  const from = source();
  if (state.play?.from !== from) { state.play = { from, steps: stepsOf(from), index: 0, done: false }; beginStep(state.play); }
  const { play } = state, { view } = play.step;
  if (play.done) return play;
  play.t += dt;
  state.t += dt;
  if (view.live) {
    live.step(dt * (view.rate ?? 1));
    if (play.compare) beside.step(dt * (view.rate ?? 1));
  } else {
    player.game = { ...player.game, settings: { hardcore: choice.mode === 'hardcore' && from === ownSource } };
    stepView(player, view, state.t, dt);
  }
  const over = view.live && (live.done || view.live.loop) ? live.done && (!play.compare || beside.done) : play.t >= lasts(play.step);
  if (over && play.index + 1 < play.steps.length) { play.index++; beginStep(play); } else play.done = over;
  return play;
}

// --- What is seen ---

const label = (value) => HAND_ITEMS.find((i) => i.value === String(value ?? ''))?.label ?? (value === null || value === undefined ? 'Nothing' : String(value));

function renderSummary({ from, step, index, steps, done }) {
  const { view } = step, given = from.given ?? [], player = active();
  const s = player.bodyState ?? {};
  const action = PLAYER_ACTIONS.find((a) => a.id === choice.action);
  const speed = view.live ? Math.hypot(player.velocity.x, player.velocity.z) : view.move ? player.selectBaseSpeed() : 0;
  $('summary').textContent = [
    `speed: ${speed.toFixed(3)} m/s${view.move || view.live ? ' (the game\'s own, for this)' : ''}`,
    ...(view.live ? [`${hasBars(player) ? `health: ${player.health.toFixed(1).replace('.0', '')} of ${player.maxHealth}${player.absorption ? ` and ${player.absorption} golden` : ''} · ` : ''}height: ${player.position.y.toFixed(2)}`,
      `effects: ${[...player.statusEffects].map(([id, e]) => `${id.replaceAll('_', ' ')} ${e.level}`).join(', ') || 'none'}`] : []),
    `stride swing: ${(s.swing ?? 0).toFixed(2)} (Java: 4 x blocks a tick, at most 1)`,
    `right hand: ${label(view.main)} -- ${s.rightArmPose ?? 'empty'} pose`,
    `left hand: ${label(view.off)} -- ${s.leftArmPose ?? 'empty'} pose`,
    `armour: ${view.armour === 'cycle' ? 'every kind in turn' : view.armour || 'none'}${view.trim ? ' (trimmed)' : ''}`,
    `looking: ${(view.pitch ?? 0).toFixed(2)} rad ${(view.pitch ?? 0) > 0 ? 'up' : (view.pitch ?? 0) < 0 ? 'down' : 'ahead'}`,
  ].join('\n');
  $('status').textContent = given.length ? `Given ${given.join(' and ')}.` : '';
  for (const b of $('action-buttons').children) b.classList.toggle('on', !state.run && !state.pinned && !state.demo && b.dataset.action === choice.action);
  const current = state.run?.current, scenario = current?.scenario ?? state.pinned ?? state.demo;
  $('badge').replaceChildren();
  const title = document.createElement('div');
  title.textContent = current ? `${current.index + 1}/${current.total} · ${scenario.title}` : scenario ? scenario.title : `${action?.label ?? 'Player'}${view.main !== null && view.main !== undefined ? ` · ${label(view.main)}` : ''}`;
  $('badge').append(title);
  if (scenario) { const q = document.createElement('q'); q.textContent = scenario.rule; $('badge').append(q); }
  if (step.title) { const what = document.createElement('div'); what.className = 'step'; what.textContent = steps.length > 1 ? `Part ${index + 1} of ${steps.length} · ${step.title.replace(/^\d\. /, '')}` : step.title; $('badge').append(what); }
  const seen = document.createElement('div');
  seen.className = 'seen';
  seen.textContent = `${perspective() === null ? 'Free camera' : PERSPECTIVES[perspective()]} · drag to look around · P changes the view`;
  $('badge').append(seen);
  if (state.live && live.caption()) { const said = document.createElement('div'); said.className = 'said'; said.textContent = live.caption(); $('badge').append(said); }
  if (view.sleep && !state.live && from === ownSource) { const said = document.createElement('div'); said.className = 'said'; said.textContent = nightOver(view) ? 'Morning: the night has been slept through' : 'Asleep. It is night'; $('badge').append(said); }
  $('rides').hidden = !(from === ownSource && choice.action === 'ride') && scenario?.id !== 'ride';
  $('replay').hidden = !done;
  showFacts(step);
  for (const b of $('view-buttons').children) b.classList.toggle('on', b.dataset.perspective === String(perspective()));
  window.__playerInspector = { perspective: perspective(), live: state.live ? { health: player.health, caption: live.caption(), y: player.position.y, x: player.position.x } : null, view, bodyState: s, results: [...state.results.values()], running: Boolean(state.run) };
}

/** The two players in numbers, and the examples that a view cannot show. */
function showFacts({ view, example }) {
  const tables = [];
  if (view.live && view.measure && numberRows(view.measure, [live, ...(view.compare ? [beside] : [])]).length) tables.push({ head: view.compare ? ['', ...playerRoles(view.compare).map((role, i) => `${role}: ${i ? view.compare.label : view.compare.withLabel}`)] : null, rows: numberRows(view.measure, view.compare ? [live, beside] : [live]) });
  if (example) tables.push(example);
  $('facts').hidden = !tables.length;
  $('facts').replaceChildren(...tables.map(({ title, head, rows }) => {
    const table = document.createElement('table');
    if (title) table.createCaption().textContent = title;
    if (head) { const tr = table.createTHead().insertRow(); for (const text of head) { const th = document.createElement('th'); th.textContent = text; tr.append(th); } }
    const body = table.createTBody();
    for (const row of rows) { const tr = body.insertRow(); for (const text of row) tr.insertCell().textContent = text; }
    return table;
  }));
}

// --- The showcase ---

function resultItem(scenario, result) {
  const li = document.createElement('li');
  li.className = result ? (result.ok ? 'ok' : 'fail') : '';
  li.dataset.id = scenario.id;
  const head = document.createElement('div');
  head.textContent = `${result ? (result.ok ? '✓' : '✗') : '▷'} ${scenario.title}`;
  const q = document.createElement('q');
  q.textContent = scenario.rule;
  li.append(head, q);
  if (result) { const pre = document.createElement('pre'); pre.textContent = result.detail; li.append(pre); }
  li.onclick = () => {
    clearEffects(); // whatever was playing gives way, an effect too
    state.pinned = scenario;
    restart();
    // Checked as it is shown.
    const [checked] = runPlayerShowcase([scenario.id]);
    state.results.set(scenario.id, checked);
    li.replaceWith(resultItem(scenario, checked));
    markCurrent(scenario.id);
  };
  return li;
}
function markCurrent(id) { for (const li of $('showcase-results').children) li.classList.toggle('current', li.dataset?.id === id); }

/** Until the case on show has been played through, and a moment to see how it ended. */
const played = (scenario, run) => new Promise((resolve) => { let ended = null; const step = () => { if (state.play?.from === scenario && state.play.done) ended ??= performance.now(); if (run.stopped || (ended && performance.now() - ended > 1200)) resolve(); else requestAnimationFrame(step); }; step(); });

/** Every case, by section, to click on; each section has a button that runs all of it. */
function listCases() {
  let group = null;
  for (const scenario of playerScenarios()) {
    if (scenario.group !== group) {
      group = scenario.group;
      const g = document.createElement('li'), b = document.createElement('button'), name = group;
      g.className = 'group';
      b.textContent = '▶ Run section';
      b.onclick = () => runShowcase(name).catch(fail);
      g.append(name, b);
      $('showcase-results').append(g);
    }
    $('showcase-results').append(resultItem(scenario, null));
  }
}
const itemOf = (id) => [...$('showcase-results').children].find((li) => li.dataset.id === id);

/** Show and check every case, or one section's. */
async function runShowcase(section = null) {
  clearEffects(); // whatever was playing gives way, another run too
  const scenarios = playerScenarios().filter((s) => !section || s.group === section), results = [], run = { stopped: false, current: null, results, total: 0 };
  run.total = scenarios.length;
  state.run = run;
  $('showcase').disabled = true;
  $('showcase-stop').disabled = false;
  const status = $('showcase-status');
  status.className = 'running';
  for (const [index, scenario] of scenarios.entries()) {
    run.current = { index, total: scenarios.length, scenario };
    restart();
    status.textContent = `Showing ${index + 1}/${scenarios.length}: ${scenario.title}`;
    markCurrent(scenario.id);
    const li = itemOf(scenario.id);
    li.scrollIntoView({ block: 'nearest' });
    // Played once, all its parts: then the same behaviour checked on a fresh player.
    await played(scenario, run);
    if (run.stopped) return;
    const [result] = runPlayerShowcase([scenario.id]);
    results.push(result);
    state.results.set(scenario.id, result);
    li.replaceWith(resultItem(scenario, result));
    markCurrent(scenario.id);
  }
  const passed = results.filter((r) => r.ok).length;
  endRun();
  restart();
  status.className = passed === scenarios.length ? 'pass' : 'partial';
  status.textContent = `${passed}/${scenarios.length} player behaviours match Minecraft Java.${passed < scenarios.length ? ' Failed: ' + results.filter((r) => !r.ok).map((r) => r.title).join('; ') : ''}`;
}

/** End the run that is playing, if one is: stopped, over, or something else was clicked. */
function endRun() {
  const { run } = state;
  if (!run) return;
  run.stopped = true;
  state.run = null;
  $('showcase').disabled = false;
  $('showcase-stop').disabled = true;
  $('showcase-status').className = 'skipped';
  $('showcase-status').textContent = `Stopped after ${run.results.length}/${run.total}: ${run.results.filter((r) => r.ok).length} passed.`;
  markCurrent(null);
}

listCases();
$('showcase').onclick = () => runShowcase().catch(fail);
$('showcase-stop').onclick = () => { own(); restart(); };
function fail(error) { $('status').textContent = `Error: ${error.message}`; console.error(error); }

function resize() {
  const w = $('view').clientWidth, h = $('view').clientHeight;
  renderer.setSize(w, h);
  camera.aspect = w / Math.max(1, h);
  camera.updateProjectionMatrix();
  playerCamera.aspect = camera.aspect;
  playerCamera.updateProjectionMatrix();
  hands?.resize(w, Math.max(1, h));
}
new ResizeObserver(resize).observe($('view'));
resize();

/** The first person's hands: what the right one holds, the shield in the left, swinging and bobbing as in the game. */
let punching = false;
const eating = (view) => (view.live ? (live.eating ? (live.t - (view.live.eat ?? 0)) % 1.6 : null) : view.eat ? state.t % 1.6 : null);
function drawHands(shown, view, dt, from) {
  if (!hands) return;
  const { inventory } = shown;
  hands.setItem(inventory.getActiveItem());
  hands.setOffhandItem(inventory.getOffhandItem());
  if (shown.isPunching && !punching) hands.swing();
  punching = shown.isPunching;
  hands.update(dt, Math.hypot(shown.velocity.x, shown.velocity.z), eating(view), shown.isBlocking, shown.bowDraw, shown.crossbowDraw, shown.inventory.getActiveItem()?.charged?.id);
  if (from === 0 && !view.sleep && !shown.isDead) hands.render(renderer);
}

// --- Light, night and water ---

const DAY = new THREE.Color(0x8fbcff), NIGHT = new THREE.Color(0x060914), SLEEP_SECONDS = 3.5; // bed.js: the night slept through
const nightOver = (view) => !view.sleep || state.t > SLEEP_SECONDS;
/** The scene as it is before any effect: noon or night, in the air or, for the player's own eyes, under water. */
function setLight(view, from) {
  const night = view.night || (view.sleep && !state.live && state.play.from === ownSource && !nightOver(view)), depth = view.live?.water ?? 0, eyes = playerCamera.position.y;
  const under = from !== null && depth > 0 && eyes < depth;
  ambient.intensity = night ? 0.16 : 2;
  ambient.color.setHex(0xffffff);
  ambient.groundColor.setHex(0x5a6577);
  sun.intensity = night ? 0.06 : 1.6;
  scene.background.copy(night ? NIGHT : DAY);
  scene.fog.near = 14;
  scene.fog.far = 24;
  if (under) {
    const has = (id) => live.player.hasStatusEffect(id);
    scene.background.setRGB(...underwaterFogColor(night ? 0 : 1, depth - eyes));
    scene.fog.near = UNDERWATER_FOG.near;
    scene.fog.far = underwaterVisibility(live.t, { nightVision: has('night_vision'), conduitPower: has('conduit_power') }).far;
  }
  scene.fog.color.copy(scene.background);
  water.visible = !under && Boolean(view.swim || depth);
  water.scale.set((view.pool ?? (depth ? 16 : 9)) / 9, (depth || 1.1) / 1.1, (view.pool ?? (depth ? 16 : 9)) / 9);
  water.position.y = (depth || 1.1) / 2;
}

const clock = new THREE.Clock();
const followAt = new THREE.Vector3();
let summaryIn = 0, followed = null;
renderer.setAnimationLoop(() => {
  const dt = Math.min(0.05, clock.getDelta());
  const play = advance(dt), { view } = play.step, shown = active(), from = perspective(), moving = play.done ? 0 : dt;
  (view.live ? player : live.player).fireOverlay?.update(0, false);
  beside.player.fireOverlay?.update(0, false);
  shown.perspective = from ?? 1;
  if (from === null) { shown.model.visible = true; $('crosshair').style.display = 'none'; } else {
    shown.placeCamera(dt);
    if (from === 0) { playerCamera.rotation.y += look.yaw; playerCamera.rotation.x = Math.max(-1.55, Math.min(1.55, playerCamera.rotation.x + look.pitch)); }
    playerCamera.updateMatrixWorld();
  }
  if (view.live) { drawBlocks(live); }
  const roles = play.compare ? playerRoles(play.compare) : [];
  // Through its own eyes a player's own plate would hang before the view.
  plateOver(live, from === 0 ? null : roles[0], play.compare?.withLabel, moving);
  if (play.compare) drawBlocks(beside);
  plateOver(beside, roles[1], play.compare?.label, moving);
  showBars(view, state.t, moving);
  bed.visible = Boolean(view.sleep);
  // The camera keeps its angle and goes along with the player; a new part or case starts beside it at once.
  if ($('follow').checked) {
    followAt.copy(shown.position);
    if (play.compare) followAt.x += beside.group.position.x / 2;
    followAt.y += view.sleep || view.swim ? 0.7 : view.sneak ? 0.85 : 1.0;
    const delta = followAt.sub(controls.target).multiplyScalar(followed === play.step ? Math.min(1, dt * 6) : 1);
    followed = play.step;
    controls.target.add(delta);
    camera.position.add(delta);
  }
  controls.enabled = from === null;
  controls.update();
  setLight(view, from);
  // What the effects do to the sight is for the player's own eyes, not for a viewer standing by.
  const eyes = from === null ? camera : playerCamera, seconds = state.live ? live.t : state.t;
  const clear = from === null ? null : applySight({ scene, camera: eyes, lights: [ambient, sun] }, effectSight(shown.statusEffects, seconds), seconds);
  renderer.clear();
  renderer.render(scene, eyes);
  clear?.();
  drawHands(shown, view, moving, from);
  summaryIn -= dt;
  if (summaryIn <= 0) { renderSummary(play); summaryIn = 0.1; }
});

buildStage().then(() => { if (params.get('showcase') === '1') runShowcase().catch(fail); }).catch(fail);
