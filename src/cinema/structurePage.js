// A film's structure page (film/README.md, "Every film has a cast page and a structure page"; the user, 2026-11-27: "a
// structure.html which works like the structure Inspector in the game so that I can see the commonly used structures in
// the movie, like the Hallowed Citadel in episode 1"). The film's world is built once, exactly as the film builds it
// (its structures index, e.g. brokenStructuresGemini4.js), and each structure is shown alone: only the chunks round its
// box are drawn, on an orbit camera, under a plain daylight, with a cut that takes away everything above a height so
// the inside of a hall can be seen. film/scripts/build-inspectors.mjs packs the page into one file beside the film's
// Theater clips (structure.html), opened with a double-click.
import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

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
function chunksFor(s, margin = 10) {
  const [x0, z0, x1, z1] = s.box; let n = 0;
  for (const [ck, meshes] of meshed.chunkMeshes) {
    const [cx, cz] = ck.split(',').map(Number), a = cx * 16, b = cz * 16;
    const on = whole || (a + 16 > x0 - margin && a < x1 + margin && b + 16 > z0 - margin && b < z1 + margin);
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
  cur = STRUCTURES.find(s => s.id === id) ?? STRUCTURES[0]; whole = false; $('world').classList.remove('on');
  const n = chunksFor(cur); aim(cur.view ? 'view' : cur.above ? 'above' : 'around');
  $('card').innerHTML = `<h2>${cur.name}</h2><div>${cur.note}</div><div style="color:#a9b8ca;font-size:12px;margin-top:4px">blocks x ${cur.box[0]} to ${cur.box[2]}, z ${cur.box[1]} to ${cur.box[3]} · ${n} chunks drawn · the world built in ${(built / 1000).toFixed(1)} s</div>`;
  for (const b of document.querySelectorAll('.place')) b.classList.toggle('sel', b.dataset.id === id);
  if (location.hash.slice(1) !== id) history.replaceState(null, '', '#' + id);
}
for (const s of STRUCTURES) {
  const b = document.createElement('button'); b.className = 'place'; b.dataset.id = s.id; b.textContent = s.name; b.title = s.note; b.onclick = () => show(s.id); $('list').append(b);
}
$('cut').oninput = e => { const v = +e.target.value; cut.constant = v >= 40 ? 1e4 : G0 + v; $('cutv').textContent = v >= 40 ? 'everything shown' : `${v} blocks above the ground`; };
$('around').onclick = () => aim('around'); $('above').onclick = () => aim('above');
$('spin').onclick = () => { state.spin = !state.spin; $('spin').classList.toggle('on', state.spin); controls.autoRotate = state.spin; };
$('world').onclick = () => { whole = !whole; $('world').classList.toggle('on', whole); chunksFor(cur); };

function tick() { controls.update(); renderer.render(scene, camera); requestAnimationFrame(tick); }
show((STRUCTURES.find(s => s.id === location.hash.slice(1)) ?? STRUCTURES[0]).id);
requestAnimationFrame(tick);
window.inspector = { kind: 'structure', ids: STRUCTURES.map(s => s.id), show, async all() { return STRUCTURES.length; } };
window.__inspectorReady = true;
