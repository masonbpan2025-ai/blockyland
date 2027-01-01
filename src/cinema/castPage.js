// A film's cast page (film/README.md, "Every film has a cast page and a structure page"; the user, 2026-11-27: "a
// cast.html page that is similar in nature to the mob Inspector in the game so that I can quickly see view the design
// of each character without needed any clip"). Every figure of the film, one of each kind, made, armed and dressed as
// the film makes it (the film's cast index, e.g. brokenCastIndexGemini4.js), under a plain daylight, on an orbit
// camera: its face in every emotion, the head turned through the range the film gives it (what the shoulders wear must
// not pass through it: cineBodies.js neckClashes, film/README.md general guideline 8), a walk, a turntable. Each figure
// is built when it is first chosen. film/scripts/build-inspectors.mjs packs the page into one file beside the film's
// Theater clips (cast.html), opened with a double-click.
// Every entry is checked as it is built (castChecks.js; the user's complaints about this page, each made a check): a
// person has hair or a covered head, or its entry says why the story leaves it without; a beast is the game's own mob,
// its legs move on Walk and its head turns on "Turn the head" (a beast of cineRide.js walks in place from a route of its
// own: a frog hops). The card shows what was found; window.inspector.checks() returns it for build-inspectors.mjs.
import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { poseFigure } from './ironFigure.js';
import { EMOTIONS, emotionPose } from './cineFaceAct.js';
import { EXPRESSIONS } from './claudeFace.js';
import { neckClashes, carryClashes, faceClear, HEAD_RANGE } from './cineBodies.js';
import { watchLayers } from '../outfitLayers.js';
import { lookSignature, alikePairs, castFindings, headCover, poseMount, COVERED } from './castChecks.js';
import { beastsReady } from './cineRide.js';

const FILMS = { 'broken-blocks-gemini4': () => import('./broken-blocks/episode-1/brokenCastIndexGemini4.js'), 'broken-blocks-2': () => import('./broken-blocks/episode-2/brokenCastIndexEp2.js'), 'broken-blocks-ep2': () => import('./broken-blocks/episode-2/castIndex.js'), 'broken-blocks-ep3': () => import('./broken-blocks/episode-3/castIndex.js'), 'broken-blocks-ep4': () => import('./broken-blocks/episode-4/castIndex.js') };
const q = new URLSearchParams(location.search);
const key = window.__INSPECT_FILM__ ?? q.get('film') ?? Object.keys(FILMS)[0];
// the page's own markup: an entry page holds nothing but this module (film/scripts/build-inspectors.mjs writes one)
document.head.insertAdjacentHTML('beforeend', `<meta name="viewport" content="width=device-width, initial-scale=1"><style>
*{box-sizing:border-box}body{margin:0;background:#111722;color:#e7edf7;font:14px system-ui}main{display:grid;grid-template-columns:330px 1fr;height:100vh}
aside{padding:20px;overflow:auto;border-right:1px solid #344256}h1{font-size:22px;margin:0 0 4px}small{color:#a9b8ca}
label{display:block;margin:14px 0 6px;color:#b9cbe0}select,button,input{font:inherit}
select,button,input[type=search]{background:#223249;color:#eef5ff;border:1px solid #425875;border-radius:7px;padding:8px}select,input[type=search]{width:100%}
button{cursor:pointer}button:hover{background:#354d6e}button.on{background:#3d6a9e;border-color:#7fb0e8}.row{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap}
#list{margin-top:12px}.group{margin:12px 0 4px;color:#8ec7ff;font-size:12px;letter-spacing:.04em;text-transform:uppercase}
.who{display:block;width:100%;text-align:left;margin:3px 0;padding:6px 9px;background:#182436;border:1px solid #2c3e56}
.who.sel{background:#2f4c72;border-color:#7fb0e8}.who .lord{float:right;font-size:11px;color:#f0cf6a}
#view{position:relative;min-width:0}canvas{display:block;width:100%;height:100%}
#card{position:absolute;top:16px;left:18px;max-width:420px;background:#152030e0;padding:12px 15px;border-radius:9px;line-height:1.45}
#card h2{margin:0 0 2px;font-size:19px}#card .g{color:#8ec7ff;font-size:12px}#card .ok{color:#8fe0a0}#card .bad{color:#ff9d8a}#card ul{margin:4px 0 0 18px;padding:0}
#help{position:absolute;bottom:12px;left:18px;color:#a9b8ca;font-size:12px}#error{color:#ff9d8a;white-space:pre-wrap}
</style>`);
document.body.innerHTML = `<main><aside>
<h1>Cast</h1><small id="film">Loading…</small>
<label for="find">Find</label><input id="find" type="search" placeholder="a name or a realm">
<label for="emotion">Face</label><select id="emotion"></select>
<div class="row"><button id="turnHead" title="The head turns and nods through the range the film gives it: nothing the shoulders wear may pass through it">Turn the head</button><button id="walk">Walk</button><button id="spin">Turntable</button></div>
<div class="row"><button id="full">Whole figure</button><button id="close">Face</button><button id="bg">Background</button></div>
<div id="list"></div><pre id="error" role="alert"></pre>
</aside><section id="view" aria-label="3D view of the figure"><div id="card">Loading…</div><div id="help">Drag to orbit · scroll to zoom · right-drag to pan</div></section></main>`;
const $ = id => document.getElementById(id);
const fail = e => { console.error(e); $('error').textContent += (e?.stack || e) + '\n'; };
window.addEventListener('error', e => fail(e.error ?? e.message)); window.addEventListener('unhandledrejection', e => fail(e.reason));

const mod = await FILMS[key]();
const { FILM, buildEntry } = mod;
const CAST = mod.PAGE_CAST ?? mod.CAST;   // (a film whose clips still build figures its page no longer shows says so: PAGE_CAST, 2026-12-21)
document.title = `Cast · ${FILM.title} · ${FILM.episode}`;
$('film').textContent = `${FILM.title} · ${FILM.episode} · ${CAST.length} figures`;

// ------------------------------------------------------------------ the view
const view = $('view');
const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(2, devicePixelRatio)); renderer.outputColorSpace = T.SRGBColorSpace;
renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
view.prepend(renderer.domElement);
const scene = new T.Scene();
const BGS = ['#8fa9c9', '#3a4250', '#d8d2c4'], bg = { i: 0 }; scene.background = new T.Color(BGS[0]);
const camera = new T.PerspectiveCamera(32, 1, .05, 200);
const controls = new OrbitControls(camera, renderer.domElement); controls.enableDamping = true;
// a plain daylight (the natural look's day: the sun high and warm, the sky's fill, no rim): the figure's own colours
const hemi = new T.HemisphereLight('#d6e6ff', '#8a7a5e', 1.5), sun = new T.DirectionalLight('#fff1dc', 2.6), fill = new T.DirectionalLight('#a8bcff', .5);
sun.position.set(-3, 6, -4); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .02;
Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 5, bottom: -1, near: .5, far: 20 }); fill.position.set(4, 2, -2);
scene.add(hemi, sun, sun.target, fill, fill.target);
const ground = new T.Mesh(new T.CircleGeometry(7, 64).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: '#7d8a6a', roughness: .95 }));
ground.receiveShadow = true; scene.add(ground);
const grid = new T.GridHelper(14, 14, '#5d6a4c', '#6c7a5a'); grid.position.y = .002; scene.add(grid);
const resize = () => { const r = view.getBoundingClientRect(); renderer.setSize(r.width, r.height, false); camera.aspect = r.width / Math.max(1, r.height); camera.updateProjectionMatrix(); };
addEventListener('resize', resize); resize();

// ------------------------------------------------------------------ the list
const built = new Map(); // id -> { figure, faceDesign, neck, height, person, acting, painted }
let cur = null, curId = null;
const state = { emotion: 'calm', turn: false, walk: false, spin: false, t0: performance.now() };
function drawList(filter = '') {
  const list = $('list'); list.textContent = ''; let group = null; const f = filter.trim().toLowerCase();
  for (const e of CAST) {
    if (f && !`${e.name} ${e.group} ${e.note} ${e.id}`.toLowerCase().includes(f)) continue;
    if (e.group !== group) { group = e.group; const g = document.createElement('div'); g.className = 'group'; g.textContent = group; list.append(g); }
    const b = document.createElement('button'); b.className = 'who' + (e.id === curId ? ' sel' : ''); b.dataset.id = e.id;
    b.innerHTML = `${e.name}${e.lord ? '<span class="lord">lord</span>' : ''}`; b.title = e.note || '';
    b.onclick = () => show(e.id); list.append(b);
  }
}
$('find').oninput = e => drawList(e.target.value);

// (a mount of cineRide.js gives its height in metres already, at its size: measured from its box, not scaled again;
//  the card said 3.67 m for the 3.06 m ravager, and 5.5 m for the 2.3 m wolf, until 2026-12-03)
const heightOf = f => f.height && !(f.isMount || f.isHorse) ? f.height * f.scale.y : new T.Box3().setFromObject(f).getSize(new T.Vector3()).y;
// a figure its film poses its own way says so (fig.userData.castPose: an archer of the archery kit carries its bow by
// archer.carry); the page and its audits pose it that way, every other figure by poseFigure
const poseOf = f => f.userData?.castPose ?? (q => poseFigure(f, q));
async function build(id) {
  if (built.has(id)) return built.get(id);
  const entry = CAST.find(e => e.id === id);
  const { figure, faceDesign } = await buildEntry(entry);
  const person = !!(figure.spec?.torso && figure.head && figure.chest);
  if (person) poseOf(figure)({ x: 0, z: 0, yaw: 0, phase: 0, stride: 0 });
  figure.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  const b = { entry, figure, faceDesign, person, acting: !!figure.face?.acting, painted: !figure.face?.acting && typeof figure.face?.set === 'function',
    neck: person ? neckClashes(figure) : null, carry: person ? carryClashes(figure, poseOf(figure)) : null,
    faceHid: person ? faceClear(figure, poseOf(figure)) : null, height: heightOf(figure) };
  if (figure.isMount || figure.isHorse) await beastsReady(); // (the hides the game paints for its ravager and hoglin)
  b.checks = castFindings(entry, figure); b.cover = person ? headCover(figure) : null; b.yaw = 0;
  if (person) poseOf(figure)({ x: 0, z: 0, yaw: 0, phase: 0, stride: 0 }); else poseMount(figure, {});
  built.set(id, b); return b;
}

function fillEmotions(b) {
  const sel = $('emotion'), names = b.acting ? Object.keys(EMOTIONS) : b.painted ? Object.keys(EXPRESSIONS) : [];
  sel.textContent = '';
  for (const n of names) { const o = document.createElement('option'); o.value = o.textContent = n; sel.append(o); }
  sel.disabled = !names.length;
  if (!names.length) { const o = document.createElement('option'); o.textContent = 'no face that acts'; sel.append(o); }
  const want = names.includes(state.emotion) ? state.emotion : names.includes('calm') ? 'calm' : names[0];
  if (want) { sel.value = want; state.emotion = want; }
}
$('emotion').onchange = e => { state.emotion = e.target.value; };

function card(b) {
  const e = b.entry, c = $('card'), m = n => n.toFixed(2);
  c.style.left = e.cardRight ? 'auto' : ''; c.style.right = e.cardRight ? '18px' : ''; c.style.maxWidth = e.cardRight ? '300px' : '';   // (an entry whose figure holds something high on the left of the picture: the card stands on the right)
  const face = b.acting ? 'an acting face (FACIAL_ACTING.md)' : (b.figure.isMount || b.figure.isHorse) ? "the game's own head" : b.painted ? 'a painted face (its own expressions)' : 'no face that acts';
  const neck = !b.person ? '' : b.neck.length
    ? `<div class="bad">The head passes through what the shoulders wear:<ul>${b.neck.map(n => `<li>${n.piece}: ${(n.depth * 100).toFixed(1)} cm (turned ${(n.yaw * 180 / Math.PI).toFixed(0)}°, nod ${n.pitch})</li>`).join('')}</ul></div>`
    : `<div class="ok">The head turns ±${Math.round(HEAD_RANGE.yaw * 180 / Math.PI)}° and nods clear of what the shoulders wear</div>`;
  const design = b.faceDesign?.length ? `<div class="bad">Face design:<ul>${b.faceDesign.map(p => `<li>${typeof p === 'string' ? p : p.what ?? JSON.stringify(p)}</li>`).join('')}</ul></div>` : '';
  const props = b.figure.props ?? {}, wears = Object.keys(props).filter(k => props[k]?.isObject3D);
  const inHand = wears.filter(k => props[k].parent === b.figure.handL || props[k].parent === b.figure.handR);
  const named = k => props[k].userData?.gameItem || props[k].userData?.item ? `${k} (the game's ${props[k].userData.gameItem ?? props[k].userData.item})` : k;
  const carry = !b.person || !inHand.length ? '' : b.carry.length
    ? `<div class="bad">What it holds goes into its body:<ul>${b.carry.map(c => `<li>${c.prop} in the ${c.part}: ${(c.depth * 100).toFixed(0)} cm (${c.gait})</li>`).join('')}</ul></div>`
    : '<div class="ok">What it holds stays out of its body standing, walking and running</div>';
  // what it holds stays off its face, from the front and 30 and 45 degrees each side (cineBodies.js faceClear)
  const faceHid = !b.person || !inHand.length || !b.faceHid ? '' : b.faceHid.length
    ? `<div class="bad">What it holds hides its face:<ul>${b.faceHid.map(c => `<li>${c.prop}: ${(c.covered * 100).toFixed(0)}% of the face from ${c.angle}° (${c.gait})</li>`).join('')}</ul></div>`
    : '<div class="ok">What it holds stays off its face from the front and 30° and 45° to each side</div>';
  // the page's own checks (castChecks.js): hair, and a beast that is the game's and walks and turns its head
  const bad = b.checks?.length ? `<div class="bad">${b.checks.map(x => x.text).join('<br>')}</div>` : '';
  const cc = b.figure.userData?.castCheck, gm = b.figure.isHorse ? { kind: 'horse', from: 'src/horseModel.js' } : b.figure.userData?.gameMob;
  const okBeast = !b.checks?.length && cc ? `<div class="ok">The game's ${gm?.kind ?? 'mob'} (${gm?.from ?? ''}): on Walk its legs turn ${cc.legMove}°${b.figure.hop ? ' (it hops)' : ''}; its head turns and nods ${cc.headMove}°; its lowest point ${cc.ground} mm from the ground (standing, turning, walking)</div>` : '';
  const hair = !b.person || b.checks?.length ? '' : b.cover?.hair ? `<div class="ok">Hair (${b.cover.hair === 'shell' ? 'a hair shell' : "painted like Steve's"})</div>`
    : b.cover?.covered >= COVERED ? `<div class="ok">Its head is covered (${b.cover.by.join(', ')})</div>` : e.bald ? `<div class="ok">No hair: ${e.bald}</div>` : '';
  c.innerHTML = `<div class="g">${e.group}</div><h2>${e.name}</h2>${e.note ? `<div>${e.note}</div>` : ''}`
    + `<div>${m(b.height)} m tall · ${face}${e.lord ? (b.acting ? ' · a lord: his face carries a bearing under every expression (narrower eyes, full brows, heavier lids)' : ' · a lord (his own painted face: the bearing is for acting faces)') : ''}</div>`
    + (wears.length ? `<div>Holds or wears: ${wears.map(named).join(', ')}</div>` : '') + bad + hair + okBeast + neck + carry + faceHid + design;
}

function frame(kind = 'full') {
  if (!cur) return;
  const f = cur.figure, h = cur.height, fov = camera.fov * Math.PI / 180;
  if (kind === 'close' && cur.person) {
    const p = new T.Vector3(); f.updateMatrixWorld(true); f.head.getWorldPosition(p); p.y += .3 * f.scale.y;
    const d = .9 * f.scale.y / Math.tan(fov / 2);
    controls.target.copy(p); camera.position.set(p.x + d * .25, p.y + .05, p.z - d);
  } else {
    const box = new T.Box3().setFromObject(f), c = box.getCenter(new T.Vector3()), s = box.getSize(new T.Vector3());
    const d = Math.max(s.y, s.x * 1.2, h) * .62 / Math.tan(fov / 2);
    controls.target.set(c.x, Math.min(c.y, h * .55), c.z); camera.position.set(c.x + d * .42, h * .62, c.z - d);
  }
  controls.update();
}
$('full').onclick = () => frame('full'); $('close').onclick = () => frame('close');
$('bg').onclick = () => { bg.i = (bg.i + 1) % BGS.length; scene.background = new T.Color(BGS[bg.i]); };
const toggle = (id, k) => { $(id).onclick = () => { state[k] = !state[k]; $(id).classList.toggle('on', state[k]); }; };
toggle('turnHead', 'turn'); toggle('walk', 'walk'); toggle('spin', 'spin');

async function show(id) {
  const b = await build(id);
  if (cur) scene.remove(cur.figure);
  cur = b; curId = id; scene.add(b.figure); b.figure.position.set(0, 0, 0); b.yaw = 0;
  fillEmotions(b); card(b); drawList($('find').value); frame('full');
  if (location.hash.slice(1) !== id) history.replaceState(null, '', '#' + id);
  return b;
}

// ------------------------------------------------------------------ every frame
let last = performance.now();
function tick(now) {
  const dt = Math.min(.1, (now - last) / 1000), t = (now - state.t0) / 1000; last = now;
  if (cur) {
    const f = cur.figure;
    if (state.spin) f.rotation.y += dt * .6;
    // a beast of cineRide.js (the game's horse, wolf, pig, ravager, hoglin, frog): standing, or walking in place from a
    // route of its own (a frog hops), its head turned and nodded through the same sweep as a person's
    if (!cur.person && (f.isMount || f.isHorse)) {
      if (state.spin) cur.yaw += dt * .6;
      poseMount(f, { t, walk: state.walk, turn: state.turn ? t * .9 / (2 * Math.PI) : null, yaw: cur.yaw });
    }
    // a beast that is not a mount (a hen, a sheep: clips/farmBeasts.js) animates itself: figure.userData.castAnimate(t, { walk, turn })
    if (!cur.person && f.userData?.castAnimate) f.userData.castAnimate(t, { walk: state.walk, turn: state.turn ? Math.sin(t * .9) : null });
    if (cur.person) {
      const ep = cur.acting ? emotionPose(state.emotion) : {};
      const yaw = f.rotation.y;
      const headYaw = state.turn ? Math.sin(t * .9) * HEAD_RANGE.yaw : 0;
      const headPitch = (state.turn ? HEAD_RANGE.pitch[0] + (HEAD_RANGE.pitch[1] - HEAD_RANGE.pitch[0]) * (.5 + .5 * Math.sin(t * 1.7)) : 0) + (ep.headPitch ?? 0);
      poseOf(f)({ x: 0, z: 0, yaw, phase: state.walk ? t * Math.PI * 2 : 0, stride: state.walk ? .9 : 0, headYaw, headPitch, headRoll: ep.headRoll ?? 0 });
      f.rotation.y = yaw;
      // a blink every 3.2 s, 4 frames long, as a face does at rest
      const blink = (t % 3.2) < .14;
      if (cur.acting) f.face.pose(blink ? { ...ep, lidU: 1, lidL: 0 } : ep);
      else if (cur.painted) f.face.set({ ...(EXPRESSIONS[state.emotion] ?? {}), ...(blink ? { eyeOpen: 0 } : {}) });
      watchLayers(f);
    }
  }
  controls.update(); renderer.render(scene, camera); requestAnimationFrame(tick);
}
requestAnimationFrame(tick);

// the first figure: the one in the address (#id), else the first lord, else the first
drawList();
const first = CAST.find(e => e.id === location.hash.slice(1)) ?? CAST.find(e => e.lord) ?? CAST[0];
await show(first.id);
// for film/scripts/build-inspectors.mjs: build every figure once, so every texture the page needs is fetched
window.inspector = { kind: 'cast', ids: CAST.map(e => e.id), show,
  /** The page's view, for probes that draw it frame by frame (the flicker probe of 2026-12-03): the scene, its sun, the ground and the figure shown. */
  view: () => ({ T, scene, renderer, camera, controls, sun, ground, grid, state, cur }),
  async all() { for (const e of CAST) await build(e.id); await show(first.id); return CAST.length; },
  /** Every entry's checks (castChecks.js): { findings: [{ kind, id, text }], people, beasts: [{ id, game, legMove, headMove }], hair: [{ id, hair, covered, by, bald }] } */
  async checks() {
    const findings = [], beasts = [], hair = [], people = [];
    for (const e of CAST) { const b = await build(e.id); findings.push(...b.checks);
      if (b.person && b.figure.userData?.kit) people.push({ id: e.id, group: e.group ?? null, look: lookSignature(b.figure), one: b.figure.name || null });
      if (b.person) hair.push({ id: e.id, hair: b.cover.hair, covered: +b.cover.covered.toFixed(2), by: b.cover.by.slice(0, 2), bald: e.bald ?? null });
      else if (b.figure.userData?.castCheck || b.checks.some(x => x.kind.startsWith('beast'))) beasts.push({ id: e.id, ...(b.figure.userData?.castCheck ?? {}) }); }
    return { findings, hair, beasts, alike: alikePairs(people), people };
  } };
window.__inspectorReady = true;
