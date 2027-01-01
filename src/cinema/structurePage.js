// A film's structure page (film/README.md, "Every film has a cast page and a structure page"; the user, 2026-11-27: "a
// structure.html which works like the structure Inspector in the game so that I can see the commonly used structures in
// the movie, like the Hallowed Citadel in episode 1"). The film's world is built once, exactly as the film builds it
// (its structures index, e.g. brokenStructuresGemini4.js), and each structure is shown alone: only the chunks round its
// box are drawn, on an orbit camera, under a plain daylight, with a cut that takes away everything above a height so
// the inside of a hall can be seen. film/scripts/build-inspectors.mjs packs the page into one file beside the film's
// Theater clips (structure.html), opened with a double-click.
import { trimTrees } from './settle.js';
import { findFloating, wholeView } from '../../film/scripts/floating.mjs';
import { findCoplanar } from '../../film/scripts/flickerFaces.mjs';
import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { texturePackSwitch, tilesUsed } from './texturePackSwitch.js';

const FILMS = { 'broken-blocks-gemini4': () => import('./broken-blocks/episode-1/brokenStructuresGemini4.js'), 'broken-blocks-2': () => import('./broken-blocks/episode-2/brokenStructuresEp2.js'), 'broken-blocks-ep2': () => import('./broken-blocks/episode-2/structures.js'), 'broken-blocks-ep3': () => import('./broken-blocks/episode-3/structures.js'), 'broken-blocks-ep4': () => import('./broken-blocks/episode-4/structures.js') };
const q = new URLSearchParams(location.search);
const key = window.__INSPECT_FILM__ ?? q.get('film') ?? Object.keys(FILMS)[0];
// the page's own markup: an entry page holds nothing but this module (film/scripts/build-inspectors.mjs writes one)
document.head.insertAdjacentHTML('beforeend', `<meta name="viewport" content="width=device-width, initial-scale=1"><style>
*{box-sizing:border-box}body{margin:0;background:#111722;color:#e7edf7;font:14px system-ui}main{display:grid;grid-template-columns:330px 1fr;height:100vh}
aside{padding:20px;overflow:auto;border-right:1px solid #344256}h1{font-size:22px;margin:0 0 4px}small{color:#a9b8ca}
label{display:block;margin:14px 0 6px;color:#b9cbe0}select,button,input{font:inherit}
button{background:#223249;color:#eef5ff;border:1px solid #425875;border-radius:7px;padding:8px;cursor:pointer}button:hover{background:#354d6e}button.on{background:#3d6a9e;border-color:#7fb0e8}
.row{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap}input[type=range]{width:100%}
.place{display:block;width:100%;text-align:left;margin:4px 0;padding:7px 9px;background:#182436;border:1px solid #2c3e56}.place.sel{background:#2f4c72;border-color:#7fb0e8}
#view{position:relative;min-width:0}canvas{display:block;width:100%!important;height:100%!important}
#card{position:absolute;top:16px;left:18px;max-width:460px;background:#152030e0;padding:12px 15px;border-radius:9px;line-height:1.45}#card h2{margin:0 0 4px;font-size:19px}
#help{position:absolute;bottom:12px;left:18px;color:#a9b8ca;font-size:12px}#error{color:#ff9d8a;white-space:pre-wrap}
</style>`);
document.body.innerHTML = `<main><aside>
<h1>Structures</h1><small id="film">Loading…</small>
<div id="list"></div>
<label for="cut">Cut away above: <span id="cutv">everything shown</span></label><input id="cut" type="range" min="0" max="40" value="40">
<div class="row"><button id="around">Around it</button><button id="above">From above</button><button id="spin">Turntable</button><button id="world">The whole world</button></div>
<pre id="error" role="alert"></pre>
</aside><section id="view" aria-label="3D view of the structure"><div id="card">Building the film's world…</div><div id="help">Drag to orbit · scroll to zoom · right-drag to pan</div></section></main>`;
const $ = id => document.getElementById(id);
const fail = e => { console.error(e); $('error').textContent += (e?.stack || e) + '\n'; };
window.addEventListener('error', e => fail(e.error ?? e.message)); window.addEventListener('unhandledrejection', e => fail(e.reason));

const { FILM, STRUCTURES, buildWorld, G0 } = await FILMS[key]();
document.title = `Structures · ${FILM.title} · ${FILM.episode}`;
$('film').textContent = `${FILM.title} · ${FILM.episode}`;
const drawn = ([x0, z0, x1, z1], margin = 10) => (cx, cz) => cx * 16 + 16 > x0 - margin && cx * 16 < x1 + margin && cz * 16 + 16 > z0 - margin && cz * 16 < z1 + margin; // a structure's own chunks
const views = new Map(); // structure id -> the keys of its chunks, and of those that hold up what the edge would slice
globalThis.__beforeMesh = world => { for (const s of STRUCTURES) { const on = drawn(s.box); views.set(s.id, wholeView(world, [...world.chunks.keys()].filter(k => on(...k.split(',').map(Number))))); } return trimTrees(world, [...views.values()].map(v => (cx, cz) => v.has(`${cx},${cz}`))); };
const t0 = performance.now();
const { stage, meshed } = await buildWorld();
const built = Math.round(performance.now() - t0);

// ------------------------------------------------------------------ the view (the stage's own renderer and scene)
const view = $('view'), { renderer, scene } = stage;
renderer.setPixelRatio(Math.min(2, devicePixelRatio)); renderer.localClippingEnabled = true;
view.prepend(renderer.domElement);
scene.background = new T.Color('#9cbfe2'); scene.fog = null;
stage.hemi.intensity = 1.7; stage.sun.position.set(-40, 90, -30); stage.sun.intensity = 3;
const camera = new T.PerspectiveCamera(40, 1, .2, 900);
const controls = new OrbitControls(camera, renderer.domElement); controls.enableDamping = true;
const resize = () => { const r = view.getBoundingClientRect(); renderer.setSize(r.width, r.height, false); camera.aspect = r.width / Math.max(1, r.height); camera.updateProjectionMatrix(); };
addEventListener('resize', resize); resize();
// the cut: one plane for every material, everything above it taken away
const cut = new T.Plane(new T.Vector3(0, -1, 0), 1e4); renderer.clippingPlanes = [cut];

// ------------------------------------------------------------------ one structure at a time
let cur = null, whole = false;
const state = { spin: false };
let look = null, recut = 0; // the game's shader and realistic textures (realismLook.js), made when first asked for
const aimLook = () => look?.focus(cur.box, cur.y ?? G0);
function chunksFor(s) {
  const mine = views.get(s.id); let n = 0;
  for (const [ck, meshes] of meshed.chunkMeshes) {
    const on = whole || mine.has(ck);
    for (const m of meshes) m.visible = on; if (on) n++;
  }
  return n;
}
function aim(kind = 'around') {
  if (!cur) return;
  // a place whose own ground is too close to a neighbour (the canyon beside the citadel) gives its own lens: the page
  // defaults to it, while Around it and From above stay available
  if (kind === 'view' && cur.view) {
    camera.position.fromArray(cur.view.eye);
    controls.target.fromArray(cur.view.target);
    controls.update();
    return;
  }
  // (a structure off the ground's level, a beacon on its peak, says its own height: s.y; the lens was in the mountain)
  const [x0, z0, x1, z1] = cur.box, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, size = Math.max(x1 - x0, z1 - z0), gy = cur.y ?? G0;
  controls.target.set(cx, gy + 4, cz);
  if (kind === 'above') camera.position.set(cx + .01, gy + size * 1.25, cz + .01);
  else camera.position.set(cx + size * .55, gy + size * .45, cz + size * .75);
  controls.update();
}
function show(id) {
  cur = STRUCTURES.find(s => s.id === id) ?? STRUCTURES[0]; whole = false; aimLook(); $('world').classList.remove('on');
  const n = chunksFor(cur); aim(cur.view ? 'view' : cur.above ? 'above' : 'around');
  $('card').innerHTML = `<h2>${cur.name}</h2><div>${cur.note}</div><div style="color:#a9b8ca;font-size:12px;margin-top:4px">blocks x ${cur.box[0]} to ${cur.box[2]}, z ${cur.box[1]} to ${cur.box[3]} · ${n} chunks drawn · the world built in ${(built / 1000).toFixed(1)} s</div>`;
  for (const b of document.querySelectorAll('.place')) b.classList.toggle('sel', b.dataset.id === id);
  if (location.hash.slice(1) !== id) history.replaceState(null, '', '#' + id);
}
for (const s of STRUCTURES) {
  const b = document.createElement('button'); b.className = 'place'; b.dataset.id = s.id; b.textContent = s.name; b.title = s.note; b.onclick = () => show(s.id); $('list').append(b);
}
$('cut').oninput = e => { const v = +e.target.value; cut.constant = v >= 40 ? 1e4 : G0 + v - .01; /* a hair under the faces: on them, a ceiling showed in torn triangles */ $('cutv').textContent = v >= 40 ? 'everything shown' : `${v} blocks above the ground`; clearTimeout(recut); recut = setTimeout(() => look?.recut(), 250); };
$('around').onclick = () => aim('around'); $('above').onclick = () => aim('above');
$('spin').onclick = () => { state.spin = !state.spin; $('spin').classList.toggle('on', state.spin); controls.autoRotate = state.spin; };
$('world').onclick = () => { whole = !whole; $('world').classList.toggle('on', whole); chunksFor(cur); };

let last = 0;
function tick(at) { const dt = Math.min(.1, (at - last) / 1000 || 0); last = at; controls.update(); if (look?.on) { look.render(dt); if (!look.shader.enabled && !look.told) { look.told = true; fail('The shader switched itself off after an error: this is the pack without it. Reload the page to try again.'); } } else renderer.render(scene, camera); requestAnimationFrame(tick); }
// the looks the page can show, a button each; T steps through them
const looks = [];
function addLook(id, label, on) { const b = document.createElement('button'); b.id = id; b.textContent = label; b.title = 'T steps through the looks'; b.onclick = () => wear(id); looks.push({ id, b, on }); return b; }
let asked = null;
async function wear(id) {
  asked = id; const l = looks.find(x => x.id === id);
  try { await l.on(); } catch (e) { fail(e); return; }
  if (asked === id) for (const x of looks) x.b.classList.toggle('on', x === l);
  if ($('qualityRow')) $('qualityRow').hidden = asked !== 'look' || !look;
}
function lookRow() {
  const row = document.createElement('div'); row.className = 'row'; row.append(...looks.map(l => l.b)); $('list').before(row); if ($('qualityRow')) row.after($('qualityRow'));
  addEventListener('keydown', e => { if (e.key.toLowerCase() === 't' && !e.ctrlKey && !e.metaKey && !e.altKey) wear(looks[(looks.findIndex(l => l.id === asked) + 1) % looks.length].id); });
}
// a resource pack tried on this page (build-inspectors.mjs --pack): the button or the T key goes back and forth
if (window.__INSPECT_PACK__) {
  const pack = await texturePackSwitch(stage, meshed.chunkMeshes), set = on => { look?.leave(); pack.set(on); };
  addLook('ours', 'Our textures', () => set(false)); addLook('pack', pack.title, () => set(true));
}
// the films' look, which the page opens with: the Daylight Shader with the Fable 128x textures (build-inspectors.mjs)
if (window.__INSPECT_LOOK__) {
  if (!looks.length) addLook('ours', 'Old look', () => look?.leave());
  const title = window.__INSPECT_LOOK__, button = addLook('look', title, async () => {
    look ??= await (making ??= (async () => {
      button.textContent = 'Making the new look…'; const { createRealismLook } = await import('./realismLook.js'), data = JSON.parse($('look-pack').textContent);
      const made = await createRealismLook({ stage, meshed, camera, cut, sun: stage.sun.position }, data, f => { button.textContent = `Reading the textures… ${Math.round(f * 100)}%`; });
      made.focus(cur.box, cur.y ?? G0); made.recut(); return made;
    })().finally(() => { making = null; button.textContent = title; }));
    if (asked === 'look') look.enter();
  }); let making = null;
  const quality = document.createElement('label'); quality.hidden = true; quality.id = 'qualityRow'; quality.innerHTML = 'Shader quality <select id="quality"><option value="low">Low</option><option value="medium" selected>Medium</option><option value="high">High</option></select> <button id="air" title="The shader\'s haze and the shadows of its clouds. Off here at first: a page looks at a place from much farther than a player does">Haze and cloud shadows</button>';
  quality.querySelector('button').onclick = e => { e.preventDefault(); const on = e.target.classList.toggle('on'); look?.setAir(on); };
  quality.querySelector('select').onchange = e => { look?.setQuality(e.target.value); e.target.blur(); }; $('list').before(quality);
}
if (looks.length > 1) { lookRow(); wear(window.__INSPECT_LOOK__ ? 'look' : 'pack');
}
show((STRUCTURES.find(s => s.id === location.hash.slice(1)) ?? STRUCTURES[0]).id);
requestAnimationFrame(tick);
// `coplanar`: the blocks' faces that would flicker (two in one plane), asked by build-inspectors.mjs of every page it builds
window.inspector = { kind: 'structure', floating: () => [...findFloating(stage.world), ...STRUCTURES.flatMap(s => { const v = views.get(s.id); return findFloating({ chunks: new Map([...stage.world.chunks].filter(([k]) => v.has(k))) }).map(g => ({ ...g, view: s.id })); })].map(({ cells, ...g }) => g), coplanar: () => findCoplanar(stage.world).pairs, realism: () => look, ids: STRUCTURES.map(s => s.id), show, async all() { return STRUCTURES.length; }, tiles: () => tilesUsed(stage.textures, meshed.chunkMeshes), look(eye, target) { camera.position.fromArray(eye); controls.target.fromArray(target); controls.update(); }, structures: STRUCTURES };
window.__inspectorReady = true;
