// The motion page (mocap.html): a video in, pose tracks for a film actor out (cineMocap.js). The pose detector is
// MediaPipe's pose landmarker, run in this browser on each frame of the clip; it is loaded from jsDelivr and its model
// from Google's model store on first use, and the video itself never leaves the page.
import * as T from 'three';
import { makeActor, pose } from './claudeActors.js';
import { trackPose } from './cineTracks.js';
import { tracksFromCapture, LM } from './cineMocap.js';

const VISION = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
const MODEL = kind => `https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_${kind}/float16/1/pose_landmarker_${kind}.task`;
const INBOX = 'cinema-mocap:last';
const $ = q => document.querySelector(q);
const video = $('video'), overlay = $('.overlay'), ink = overlay.getContext('2d');
let frames = [], tracks = null, url = null, busy = false;

function status(text, bad = false) { const s = $('.status'); s.textContent = text; s.classList.toggle('bad', bad); }

// ------------------------------------------------------------------ the clip
$('.file').addEventListener('change', e => {
  const file = e.target.files[0]; if (!file) return;
  if (url) URL.revokeObjectURL(url);
  url = URL.createObjectURL(file); video.src = url; frames = []; tracks = null; output();
  video.onloadedmetadata = () => {
    $('.to').value = video.duration.toFixed(2); $('.capture').disabled = false;
    status(`${file.name}: ${video.videoWidth}×${video.videoHeight}, ${video.duration.toFixed(1)} s. Press Capture.`);
    overlay.width = video.videoWidth; overlay.height = video.videoHeight;
  };
});

let landmarker = null, loadedKind = null;
async function detector(kind) {
  if (landmarker && loadedKind === kind) return landmarker;
  status('Loading the pose detector…');
  const vision = await import(/* @vite-ignore */ `${VISION}/vision_bundle.mjs`);
  const files = await vision.FilesetResolver.forVisionTasks(`${VISION}/wasm`);
  const make = delegate => vision.PoseLandmarker.createFromOptions(files, { baseOptions: { modelAssetPath: MODEL(kind), delegate }, runningMode: 'VIDEO', numPoses: 1 });
  landmarker?.close?.();
  try { landmarker = await make('GPU'); } catch { landmarker = await make('CPU'); } // no usable GPU: the CPU is slower but fine
  loadedKind = kind;
  return landmarker;
}
const seekTo = t => new Promise(resolve => { if (Math.abs(video.currentTime - t) < 1e-4) return resolve(); video.addEventListener('seeked', resolve, { once: true }); video.currentTime = t; });

$('.capture').addEventListener('click', async () => {
  if (busy) { busy = false; return; }
  try {
    const det = await detector($('.model').value);
    const fps = +$('.fps').value || 24, from = Math.max(0, +$('.from').value || 0), to = Math.min(video.duration, +$('.to').value || video.duration);
    busy = true; $('.capture').textContent = 'Stop'; video.pause(); frames = [];
    const total = Math.max(1, Math.floor((to - from) * fps)); let missed = 0;
    for (let i = 0; i <= total && busy; i++) {
      const t = from + i / fps; await seekTo(t);
      const r = det.detectForVideo(video, Math.round(t * 1000) + 1);
      if (r.worldLandmarks?.[0]) frames.push({ t, world: r.worldLandmarks[0], image: r.landmarks[0], aspect: video.videoWidth / video.videoHeight }); else missed++;
      drawLandmarks(r.landmarks?.[0]);
      if (i % 4 === 0) status(`Capturing… frame ${i + 1} of ${total + 1}${missed ? ` (no one seen in ${missed})` : ''}`);
    }
    status(frames.length ? `Captured ${frames.length} frames${missed ? `; no one was seen in ${missed}` : ''}.` : 'No one was seen in the clip.', !frames.length);
  } catch (err) { status(`The pose detector could not run: ${err.message}`, true); }
  busy = false; $('.capture').textContent = 'Capture';
  convert();
});

function drawLandmarks(lm) {
  ink.clearRect(0, 0, overlay.width, overlay.height); if (!lm) return;
  const W = overlay.width, H = overlay.height, p = k => [lm[LM[k]].x * W, lm[LM[k]].y * H];
  ink.lineWidth = Math.max(2, W / 320); ink.strokeStyle = '#ffcf5a'; ink.fillStyle = '#ff5a4f';
  for (const [a, b] of [['shoulderL', 'shoulderR'], ['hipL', 'hipR'], ['shoulderL', 'hipL'], ['shoulderR', 'hipR'], ['shoulderL', 'elbowL'], ['elbowL', 'wristL'], ['shoulderR', 'elbowR'], ['elbowR', 'wristR'], ['hipL', 'kneeL'], ['kneeL', 'ankleL'], ['hipR', 'kneeR'], ['kneeR', 'ankleR'], ['earL', 'eyeL'], ['earR', 'eyeR']]) {
    ink.beginPath(); ink.moveTo(...p(a)); ink.lineTo(...p(b)); ink.stroke();
  }
  for (const k of Object.keys(LM)) { ink.beginPath(); ink.arc(...p(k), ink.lineWidth * 1.4, 0, Math.PI * 2); ink.fill(); }
}

// ------------------------------------------------------------------ into tracks
const num = (q, d) => { const v = $(q).value.trim(); return v === '' ? d : +v; };
function options() {
  return {
    actor: $('.actor').value.trim() || 'hero', at: num('.at', 0), scale: num('.scale', 1), distance: num('.dist', 3), smooth: num('.smooth', 2), tolerance: num('.tol', .02),
    parts: { body: $('.p-body').checked, arms: $('.p-arms').checked, legs: $('.p-legs').checked, head: $('.p-head').checked, travel: $('.p-travel').checked },
    place: { x: num('.px', 0), z: num('.pz', 0), ground: num('.pg', undefined), turn: num('.turn', 0) * Math.PI / 180 },
  };
}
function convert() {
  tracks = frames.length > 1 ? tracksFromCapture(frames, options()) : null;
  output();
  const scrub = $('.scrub'); scrub.disabled = $('.play').disabled = !tracks;
  if (tracks) { scrub.min = frames[0].t; scrub.max = frames.at(-1).t; scrub.value = frames[0].t; show(frames[0].t); }
}
function output() {
  const json = tracks ? JSON.stringify({ tracks }, null, 1).replace(/\[\n\s+([^\][]*?)\n\s+\]/g, (_, x) => `[${x.replace(/\n\s+/g, ' ')}]`) : '';
  $('.out').value = json;
  for (const b of ['.copy', '.download', '.send']) $(b).disabled = !tracks;
  if (tracks) { const n = Object.values(tracks)[0], keys = Object.values(n).reduce((s, k) => s + k.length, 0); $('.out').title = `${Object.keys(n).length} tracks, ${keys} keys`; }
}
for (const el of document.querySelectorAll('fieldset input, fieldset select')) if (!el.matches('.file, .model, .fps, .from, .to, .scrub')) el.addEventListener('change', () => frames.length && convert());

$('.copy').onclick = () => navigator.clipboard.writeText($('.out').value).then(() => status('Copied. Paste it into a film edit’s "tracks", or use Import motion in the studio.'), () => status('Could not copy: select the text and copy it.', true));
$('.download').onclick = () => { const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([$('.out').value], { type: 'application/json' })), download: `${options().actor}-capture.json` }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
$('.send').onclick = () => {
  const o = options(), length = frames.at(-1).t - frames[0].t;
  try { localStorage.setItem(INBOX, JSON.stringify({ label: `${o.actor}, ${length.toFixed(1)} s from ${o.at} s`, tracks })); status('Sent: in the studio, press “Import the last capture”.'); } catch (err) { status(err.message, true); }
};

// ------------------------------------------------------------------ the preview: the actor doing it
const canvas = $('.preview'), renderer = new T.WebGLRenderer({ canvas, antialias: true });
const scene = new T.Scene(); scene.background = new T.Color(0x1c2226);
scene.add(new T.HemisphereLight(0xdfe9f5, 0x40382c, 2.2));
const sun = new T.DirectionalLight(0xfff0d6, 2); sun.position.set(-3, 6, 4); scene.add(sun);
const grid = new T.GridHelper(40, 40, 0x56606a, 0x323a40); scene.add(grid);
const camera = new T.PerspectiveCamera(35, 16 / 9, .1, 200);
const actor = makeActor({ name: 'preview', bendy: true, skin: '#d9a982', hair: '#3a2a1e', shirt: '#2f6f8f', pants: '#3b3f5c', face: { style: 'short', eyes: '#3b2617' } });
scene.add(actor);
function show(t) {
  if (!tracks) return;
  const o = options(), q = trackPose(tracks, o.actor, o.at + t - frames[0].t), ground = o.place.ground ?? 0;
  pose(actor, { x: o.place.x, z: o.place.z, y: ground, yaw: Math.PI, ...q });
  grid.position.set(Math.round(actor.position.x), ground, Math.round(actor.position.z));
  // the camera stands where the video's camera stood, scaled to the actor, looking at it
  const turn = o.place.turn, d = 5.5;
  camera.position.set(actor.position.x + Math.sin(turn) * d, ground + 1.3, actor.position.z + Math.cos(turn) * d); camera.lookAt(actor.position.x, ground + 1, actor.position.z);
  const w = canvas.clientWidth, h = canvas.clientHeight; if (canvas.width !== w * devicePixelRatio) renderer.setSize(w, h, false); renderer.setPixelRatio(devicePixelRatio);
  camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.render(scene, camera);
  const f = frames.reduce((best, x) => Math.abs(x.t - t) < Math.abs(best.t - t) ? x : best, frames[0]);
  drawLandmarks(f.image);
  $('.time').textContent = `${(t - frames[0].t).toFixed(2)} s of the clip · film ${(o.at + t - frames[0].t).toFixed(2)} s`;
}
$('.scrub').addEventListener('input', async e => { const t = +e.target.value; show(t); if (!busy) await seekTo(t); });
let playing = 0;
$('.play').onclick = () => {
  if (playing) { cancelAnimationFrame(playing); playing = 0; $('.play').textContent = 'Play'; video.pause(); return; }
  const scrub = $('.scrub'), start = performance.now() / 1000 - (+scrub.value - frames[0].t);
  video.currentTime = +scrub.value; video.play().catch(() => {});
  $('.play').textContent = 'Pause';
  const step = () => {
    const t = frames[0].t + performance.now() / 1000 - start;
    if (t > frames.at(-1).t) { playing = 0; $('.play').textContent = 'Play'; video.pause(); return; }
    scrub.value = t; show(t); playing = requestAnimationFrame(step);
  };
  playing = requestAnimationFrame(step);
};
addEventListener('resize', () => tracks && show(+$('.scrub').value));
renderer.render(scene, camera);
