// The studio: a timeline editor for a film's edit (cineTracks.js), opened on any film page with ?studio
// (e.g. test-reel.html?studio). It edits the shot list and the animation tracks live on the film's own picture:
//   - the timeline shows the shots as bands and one lane per animated pose key, with its keys; click to move the
//     playhead, click a key to select it, drag it to retime it (snapped to frames);
//   - the inspector edits the selected key (time, value, ease) or shot (its JSON), and adds keys at the playhead;
//   - every change is checked (checkEdit) and saved in this browser; Download / Copy give the JSON for the film's file
//     (for the test reel, src/cinema/reelEdit.json), which is what renders use.
//   - the free camera: fly over the set (drag on the picture to look, W A S D Q E to move, the wheel to dolly,
//     [ and ] for the lens) and put what you see into the shot under the playhead, as its start, its end or a key;
//   - Import motion brings in tracks from a file or from the last capture of the motion page (mocap.html).
// Physics is baked from the animation, so after changing a move that touches the cape or debris, press Re-bake.
import { sampleKeys, EASES, placeCamera } from './cineTracks.js';

const POSE_KEYS = ['x', 'z', 'y', 'yaw', 'lean', 'twist', 'spine', 'crouch', 'squash', 'headYaw', 'headPitch', 'headRoll', 'armL', 'armR', 'legL', 'legR', 'elbowL', 'elbowR', 'kneeL', 'kneeR', 'sit', 'kneel', 'rootRoll'];
const PAIRS = new Set(['armL', 'armR']); // [x, z] values
const CSS = `
#cine-studio { font: 12px/1.4 system-ui, sans-serif; color: #e8e4da; background: #15181a; border-top: 1px solid #333; padding: 10px 16px 16px; }
#cine-studio h2 { font-size: 13px; margin: 0 8px 0 0; display: inline; }
#cine-studio .bar { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; margin-bottom: 8px; }
#cine-studio button, #cine-studio select, #cine-studio input, #cine-studio textarea { font: inherit; color: inherit; background: #23282b; border: 1px solid #3c4347; border-radius: 4px; padding: 3px 7px; }
#cine-studio button:hover { background: #2f363a; }
#cine-studio canvas { width: 100%; display: block; background: #1c2023; border-radius: 4px; cursor: pointer; }
#cine-studio .cols { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 12px; margin-top: 10px; }
@media (max-width: 760px) { #cine-studio .cols { grid-template-columns: 1fr; } }
#cine-studio fieldset { border: 1px solid #333; border-radius: 4px; padding: 8px; margin: 0; min-width: 0; }
#cine-studio legend { color: #c9b98f; }
#cine-studio textarea { width: 100%; box-sizing: border-box; min-height: 150px; font-family: ui-monospace, monospace; }
#cine-studio .status { color: #9fb39a; } #cine-studio .status.bad { color: #e88a7a; }
#cine-studio label { display: inline-flex; gap: 4px; align-items: center; }
#cine-studio .wide { grid-column: 1 / -1; }
#cine-studio button.on { background: #6d5b2e; border-color: #c9b98f; }
#cine-studio .readout { font-family: ui-monospace, monospace; color: #c9c4b6; }
#stage.flying canvas { cursor: grab; outline: 2px solid #c9b98f; }
`;

export function openStudio(S) {
  const FRAME = 1 / (S.fps || 24);
  const style = document.createElement('style'); style.textContent = CSS; document.head.append(style);
  const root = document.createElement('section'); root.id = 'cine-studio'; document.body.append(root);
  root.innerHTML = `
    <div class="bar"><h2>Studio</h2><span class="time"></span>
      <button data-a="prev" title="Back one frame (,)">◀ frame</button><button data-a="next" title="On one frame (.)">frame ▶</button>
      <span style="flex:1"></span>
      <button data-a="rebake">Re-bake physics</button><button data-a="copy">Copy JSON</button><button data-a="download">Download JSON</button><button data-a="revert">Revert to file</button>
    </div>
    <canvas height="200"></canvas>
    <div class="status"></div>
    <div class="cols">
      <fieldset class="sel"><legend>Selection</legend><div class="empty">Click a key or a shot on the timeline.</div></fieldset>
      <fieldset><legend>Add a key at the playhead</legend>
        <div class="bar"><label>Actor <select class="actor">${S.cast.map(n => `<option>${n}</option>`).join('')}</select></label>
          <label>Pose key <input class="channel" list="cine-pose-keys" size="9" value="lean"></label>
          <label>Value <input class="value" size="10" placeholder="0.3 or [1, 0]"></label>
          <label>Ease <select class="ease">${Object.keys(EASES).map(e => `<option${e === 'smooth' ? ' selected' : ''}>${e}</option>`).join('')}</select></label>
          <button data-a="add">Add key</button></div>
        <datalist id="cine-pose-keys">${POSE_KEYS.map(k => `<option value="${k}">`).join('')}</datalist>
        <div class="bar"><button data-a="addShot">Add a shot at the playhead</button></div>
        <p style="margin:4px 0 0;color:#9a9a90">A track overrides the film's own pose for that key from its first key to its last. Frames: ${Math.round(1 / FRAME)} fps.</p>
        <div class="bar"><button data-a="import">Import motion…</button><button data-a="inbox" hidden></button><input type="file" class="importFile" accept=".json,application/json" hidden></div>
      </fieldset>
      <fieldset class="wide"><legend>Camera</legend>
        <div class="bar"><button data-a="fly">Fly the camera</button><span class="readout"></span></div>
        <div class="bar flyonly" hidden>
          <button data-a="camFrom">Set as the shot's start</button><button data-a="camTo">Set as the shot's end</button><button data-a="camKey">Add a camera key at the playhead</button>
          <button data-a="camShot">Back to the shot's camera</button>
        </div>
        <p style="margin:4px 0 0;color:#9a9a90">Flying: drag on the picture to look around; W A S D to move, Q E down and up, Shift for speed, the wheel to dolly, [ and ] to zoom. The picture is drawn with fewer lens samples while you fly.</p>
      </fieldset>
    </div>`;
  const $ = q => root.querySelector(q), canvas = $('canvas'), ink = canvas.getContext('2d');
  let selected = null, drag = null;
  const E = S.edit;
  E.tracks ??= {};

  function lanes() { const out = []; for (const [actor, ch] of Object.entries(E.tracks)) for (const key of Object.keys(ch)) out.push({ actor, key, keys: ch[key] }); return out; }
  const LEFT = 120, TOP = 22, SHOT_H = 22, LANE_H = 20;

  function draw() {
    const L = lanes(), dpr = devicePixelRatio || 1, w = canvas.clientWidth;
    canvas.height = (TOP + SHOT_H + 6 + L.length * LANE_H + 8) * dpr; canvas.width = w * dpr; canvas.style.height = `${canvas.height / dpr}px`;
    ink.setTransform(dpr, 0, 0, dpr, 0, 0);
    const W = w;
    const x = t => LEFT + t / S.duration * (W - LEFT - 10);
    ink.clearRect(0, 0, W, canvas.height);
    ink.fillStyle = '#9a9a90'; ink.font = '10px system-ui';
    for (let s = 0; s <= S.duration; s++) { ink.fillRect(x(s), TOP - 6, 1, 6); if (s % (S.duration > 30 ? 5 : 1) === 0) ink.fillText(`${s}s`, x(s) + 2, TOP - 8); }
    E.shots.forEach((sh, i) => {
      const end = E.shots[i + 1]?.at ?? S.duration, sel = selected?.shot === i;
      ink.fillStyle = sel ? '#6d5b2e' : i % 2 ? '#2c3a44' : '#33454f'; ink.fillRect(x(sh.at), TOP, x(end) - x(sh.at) - 1, SHOT_H);
      ink.fillStyle = '#e8e4da'; ink.fillText(sh.name ?? `Shot ${i + 1}`, x(sh.at) + 4, TOP + 14, x(end) - x(sh.at) - 8);
    });
    ink.fillStyle = '#c9b98f'; ink.fillText('shots', 8, TOP + 14);
    L.forEach((lane, j) => {
      const y = TOP + SHOT_H + 6 + j * LANE_H;
      ink.fillStyle = j % 2 ? '#1f2427' : '#22282b'; ink.fillRect(LEFT, y, W - LEFT - 10, LANE_H - 2);
      ink.fillStyle = '#c9c4b6'; ink.fillText(`${lane.actor}.${lane.key}`, 8, y + 13, LEFT - 12);
      ink.strokeStyle = '#59616a'; ink.beginPath(); ink.moveTo(x(lane.keys[0][0]), y + 9); ink.lineTo(x(lane.keys.at(-1)[0]), y + 9); ink.stroke();
      lane.keys.forEach((k, i) => {
        const sel = selected?.lane && selected.actor === lane.actor && selected.key === lane.key && selected.index === i;
        ink.fillStyle = sel ? '#ffcf5a' : '#d9d2c0'; ink.beginPath(); const cx = x(k[0]), cy = y + 9; ink.moveTo(cx, cy - 6); ink.lineTo(cx + 6, cy); ink.lineTo(cx, cy + 6); ink.lineTo(cx - 6, cy); ink.fill();
      });
    });
    ink.fillStyle = '#ff5a4f'; ink.fillRect(x(S.time), TOP - 4, 2, canvas.height / dpr - TOP);
    $('.time').textContent = `${S.time.toFixed(2)} s · frame ${Math.round(S.time / FRAME)}`;
  }

  function hit(px, py) {
    const L = lanes(), W = canvas.clientWidth, x = t => LEFT + t / S.duration * (W - LEFT - 10);
    if (py >= TOP && py < TOP + SHOT_H) { const t = (px - LEFT) / (W - LEFT - 10) * S.duration; const i = E.shots.findLastIndex(s => t >= s.at); return i >= 0 ? { shot: i } : null; }
    const j = Math.floor((py - TOP - SHOT_H - 6) / LANE_H), lane = L[j];
    if (!lane) return null;
    const i = lane.keys.findIndex(k => Math.abs(x(k[0]) - px) < 7);
    return i >= 0 ? { lane: true, actor: lane.actor, key: lane.key, index: i } : null;
  }
  const tAt = px => { const W = canvas.clientWidth; return Math.max(0, Math.min(S.duration, (px - LEFT) / (W - LEFT - 10) * S.duration)); };
  const snap = t => Math.round(t / FRAME) * FRAME;
  canvas.addEventListener('pointerdown', e => {
    const r = canvas.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top, h = hit(px, py);
    if (h) { selected = h; if (h.lane) { drag = { ...h }; canvas.setPointerCapture(e.pointerId); } inspect(); draw(); return; }
    if (px > LEFT) { S.seek(tAt(px)); draw(); }
  });
  canvas.addEventListener('pointermove', e => {
    if (!drag) return;
    const r = canvas.getBoundingClientRect(), keys = E.tracks[drag.actor][drag.key], t = snap(tAt(e.clientX - r.left));
    const lo = keys[drag.index - 1]?.[0] ?? 0, hi = keys[drag.index + 1]?.[0] ?? S.duration;
    keys[drag.index][0] = Math.max(lo, Math.min(hi, +t.toFixed(4)));
    changed(false); S.seek(keys[drag.index][0]); inspect(); draw();
  });
  canvas.addEventListener('pointerup', () => { if (drag) { drag = null; changed(); } });

  function inspect() {
    const box = $('.sel'); box.querySelector('.empty')?.remove(); box.querySelector('.body')?.remove();
    const body = document.createElement('div'); body.className = 'body'; box.append(body);
    if (selected?.lane) {
      const k = E.tracks[selected.actor][selected.key][selected.index];
      body.innerHTML = `<div class="bar"><b>${selected.actor}.${selected.key}</b> key ${selected.index + 1}</div>
        <div class="bar"><label>Time <input class="kt" size="6" value="${k[0]}"></label><label>Value <input class="kv" size="12" value='${JSON.stringify(k[1])}'></label>
        <label>Ease to the next <select class="ke">${Object.keys(EASES).map(e => `<option${(k[2] ?? 'linear') === e ? ' selected' : ''}>${e}</option>`).join('')}</select></label></div>
        <div class="bar"><button class="ka">Apply</button><button class="kgo">Go to key</button><button class="kd">Delete key</button></div>`;
      body.querySelector('.ka').onclick = () => {
        try { const keys = E.tracks[selected.actor][selected.key]; const key = [Number(body.querySelector('.kt').value), JSON.parse(body.querySelector('.kv').value)]; const ease = body.querySelector('.ke').value; if (ease !== 'linear') key.push(ease); keys[selected.index] = key; keys.sort((a, b) => a[0] - b[0]); selected.index = keys.indexOf(key); changed(); inspect(); } catch (err) { status(err.message, true); }
      };
      body.querySelector('.kgo').onclick = () => { S.seek(k[0]); draw(); };
      body.querySelector('.kd').onclick = () => {
        const ch = E.tracks[selected.actor], keys = ch[selected.key]; keys.splice(selected.index, 1);
        if (!keys.length) delete ch[selected.key]; if (!Object.keys(ch).length) delete E.tracks[selected.actor];
        selected = null; body.remove(); changed();
      };
    } else if (selected?.shot !== undefined) {
      const sh = E.shots[selected.shot];
      body.innerHTML = `<div class="bar"><b>${sh.name ?? 'Shot'}</b> starts ${sh.at} s</div><textarea spellcheck="false">${JSON.stringify(sh, null, 2)}</textarea>
        <div class="bar"><button class="sa">Apply</button><button class="sgo">Go to start</button><button class="sd">Delete shot</button></div>`;
      body.querySelector('.sa').onclick = () => { try { E.shots[selected.shot] = JSON.parse(body.querySelector('textarea').value); E.shots.sort((a, b) => a.at - b.at); changed(); draw(); } catch (err) { status(err.message, true); } };
      body.querySelector('.sgo').onclick = () => { S.seek(sh.at); draw(); };
      body.querySelector('.sd').onclick = () => { if (E.shots.length > 1) { E.shots.splice(selected.shot, 1); selected = null; body.remove(); changed(); } };
    }
  }

  function status(text, bad = false) { const s = $('.status'); s.textContent = text; s.classList.toggle('bad', bad); }
  function changed(save = true) {
    const problems = S.refresh();
    if (problems.length) { status(problems.join(' · '), true); return; }
    if (save) { try { localStorage.setItem(S.key, JSON.stringify(E)); status(`Saved in this browser at ${new Date().toLocaleTimeString()}. Download or copy the JSON to keep it in the film.`); } catch { status('Could not save in this browser; download the JSON to keep it.', true); } }
    draw();
  }

  root.addEventListener('click', e => {
    const a = e.target.dataset?.a; if (!a) return;
    if (a === 'prev' || a === 'next') { S.seek(Math.max(0, Math.min(S.duration, snap(S.time) + (a === 'next' ? FRAME : -FRAME)))); draw(); }
    if (a === 'rebake') { if (S.rebake) { status('Baking physics…'); setTimeout(() => { S.rebake(); status('Physics re-baked from the current animation.'); }, 20); } else status('This film has no physics.'); }
    if (a === 'copy') navigator.clipboard?.writeText(json()).then(() => status('JSON copied.'), () => status('Could not copy; use Download.', true));
    if (a === 'download') { const url = URL.createObjectURL(new Blob([json()], { type: 'application/json' })); const link = Object.assign(document.createElement('a'), { href: url, download: `${S.key.split(':')[1]}-edit.json` }); link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); }
    if (a === 'revert') { for (const k of Object.keys(E)) delete E[k]; Object.assign(E, structuredClone(S.fileEdit)); E.tracks ??= {}; try { localStorage.removeItem(S.key); } catch { /* nothing saved */ } selected = null; $('.sel .body')?.remove(); S.refresh(); status('Back to the film’s file.'); draw(); }
    if (a === 'add') {
      try {
        const actor = $('.actor').value, key = $('.channel').value.trim(), ease = $('.ease').value; if (!key) throw new Error('Name a pose key');
        const raw = $('.value').value.trim(), t = +snap(S.time).toFixed(4);
        const ch = (E.tracks[actor] ??= {}), keys = (ch[key] ??= []);
        const value = raw ? JSON.parse(raw) : (sampleKeys(keys, t) ?? (PAIRS.has(key) ? [0, 0] : 0));
        const k = [t, value]; if (ease !== 'linear') k.push(ease);
        const same = keys.findIndex(x => Math.abs(x[0] - t) < 1e-6); if (same >= 0) keys[same] = k; else keys.push(k);
        keys.sort((a, b) => a[0] - b[0]); selected = { lane: true, actor, key, index: keys.indexOf(k) }; changed(); inspect(); S.seek(t); draw();
        if (keys.length === 1) status(`Added. A track acts between its first and last key, so this one key shows only at ${t.toFixed(2)} s: add a second key to hold or move it.`);
      } catch (err) { status(err.message, true); }
    }
    if (a === 'fly') setFlying(!fly);
    if (a === 'camShot') setFlying(false);
    if (a === 'camFrom' || a === 'camTo' || a === 'camKey') placeHere({ camFrom: 'from', camTo: 'to', camKey: 'key' }[a]);
    if (a === 'import') $('.importFile').click();
    if (a === 'inbox') { try { importTracks(JSON.parse(localStorage.getItem(INBOX)), 'the motion page'); } catch (err) { status(err.message, true); } }
    if (a === 'addShot') {
      const t = +snap(S.time).toFixed(4), i = E.shots.findLastIndex(s => s.at <= t), copy = structuredClone(E.shots[Math.max(0, i)]);
      if (E.shots.some(s => Math.abs(s.at - t) < 1e-6)) return status('A shot already starts here.', true);
      Object.assign(copy, { at: t, name: `New shot at ${t.toFixed(2)} s` }); delete copy.dissolve;
      E.shots.splice(i + 1, 0, copy); selected = { shot: i + 1 }; changed(); inspect();
    }
  });
  const json = () => JSON.stringify(E, null, 2) + '\n';
  addEventListener('keydown', e => {
    if (e.target.closest?.('input, textarea, select')) return;
    if (e.key === ',' || e.key === '.') { S.seek(Math.max(0, Math.min(S.duration, snap(S.time) + (e.key === '.' ? FRAME : -FRAME)))); draw(); }
    if (fly && fly.keyDown(e)) e.preventDefault();
  });
  addEventListener('keyup', e => fly?.keyUp(e));

  // ---------------------------------------------------------------- the free camera
  let fly = null;
  const C = S.camera, stageBox = C.canvas.parentElement;
  const readout = () => { const c = C.get(); $('.readout').textContent = c ? `pos [${c.pos.map(x => x.toFixed(2)).join(', ')}]  look [${c.look.map(x => x.toFixed(2)).join(', ')}]  fov ${c.fov.toFixed(1)}` : ''; };
  function startFlying() {
    const c = C.get(); if (!c) return;
    const d = c.look.map((x, i) => x - c.pos[i]), dist = Math.hypot(...d) || 5;
    const st = { pos: [...c.pos], yaw: Math.atan2(-d[0], -d[2]), pitch: Math.asin(Math.max(-1, Math.min(1, d[1] / dist))), fov: c.fov, dist, keys: new Set(), samples: C.samples(2), idle: 0, raf: 0 };
    const dir = () => [-Math.sin(st.yaw) * Math.cos(st.pitch), Math.sin(st.pitch), -Math.cos(st.yaw) * Math.cos(st.pitch)];
    // after a pause, one frame at full quality
    const settle = () => { clearTimeout(st.idle); st.idle = setTimeout(() => { C.samples(st.samples); C.set(C.get()); C.samples(2); }, 450); };
    const show = () => { const f = dir(); C.set({ pos: st.pos, look: st.pos.map((x, i) => x + f[i] * st.dist), fov: st.fov }); readout(); settle(); };
    const MOVE = { w: [0, 0, 1], s: [0, 0, -1], a: [-1, 0, 0], d: [1, 0, 0], q: [0, -1, 0], e: [0, 1, 0] };
    let last = 0;
    const tick = now => {
      const dt = Math.min(.1, (now - (last || now)) / 1000); last = now;
      if ([...st.keys].some(k => MOVE[k])) {
        const f = dir(), right = [Math.cos(st.yaw), 0, -Math.sin(st.yaw)], speed = (st.keys.has('shift') ? 6 : 2) * dt;
        for (const k of st.keys) { const m = MOVE[k]; if (!m) continue; for (let i = 0; i < 3; i++) st.pos[i] += (right[i] * m[0] + (i === 1 ? m[1] : 0) + f[i] * m[2]) * speed; }
        show();
      }
      st.raf = requestAnimationFrame(tick);
    };
    let dragging = null;
    const down = e => { dragging = [e.clientX, e.clientY]; C.canvas.setPointerCapture(e.pointerId); };
    const move = e => { if (!dragging) return; st.yaw -= (e.clientX - dragging[0]) * .004; st.pitch = Math.max(-1.5, Math.min(1.5, st.pitch - (e.clientY - dragging[1]) * .004)); dragging = [e.clientX, e.clientY]; show(); };
    const up = () => { dragging = null; };
    const wheel = e => { e.preventDefault(); const f = dir(), k = -e.deltaY * .004; for (let i = 0; i < 3; i++) st.pos[i] += f[i] * k; show(); };
    C.canvas.addEventListener('pointerdown', down); C.canvas.addEventListener('pointermove', move); C.canvas.addEventListener('pointerup', up); C.canvas.addEventListener('wheel', wheel, { passive: false });
    stageBox.classList.add('flying');
    fly = {
      keyDown(e) { const k = e.key.toLowerCase(); if (k === '[' || k === ']') { st.fov = Math.max(8, Math.min(100, st.fov + (k === '[' ? -2 : 2))); show(); return true; } if (MOVE[k] || k === 'shift') { st.keys.add(k); return !!MOVE[k]; } return false; },
      keyUp(e) { st.keys.delete(e.key.toLowerCase()); },
      stop() {
        cancelAnimationFrame(st.raf); clearTimeout(st.idle); C.samples(st.samples);
        C.canvas.removeEventListener('pointerdown', down); C.canvas.removeEventListener('pointermove', move); C.canvas.removeEventListener('pointerup', up); C.canvas.removeEventListener('wheel', wheel);
        stageBox.classList.remove('flying'); fly = null; C.set(null); readout();
      },
    };
    st.raf = requestAnimationFrame(tick);
    show();
  }
  function setFlying(on) {
    if (on && !fly) startFlying(); else if (!on && fly) fly.stop();
    root.querySelector('[data-a=fly]').classList.toggle('on', !!fly); root.querySelector('.flyonly').hidden = !fly;
  }
  function placeHere(as) {
    const c = C.get(), here = S.shotHere(), shot = E.shots[here.index];
    try {
      placeCamera(shot, c, { as, t: +snap(S.time).toFixed(4), end: here.end });
      selected = { shot: here.index }; changed(); inspect();
      status(`${as === 'key' ? `A camera key at ${snap(S.time).toFixed(2)} s` : as === 'from' ? 'The start' : 'The end'} of “${shot.name ?? 'the shot'}” is now the free camera's view.`);
    } catch (err) { status(err.message, true); }
  }

  // ---------------------------------------------------------------- imported motion (mocap.html)
  const INBOX = 'cinema-mocap:last';
  function importTracks(data, from) {
    const tracks = data.tracks ?? data; let n = 0;
    for (const [actor, ch] of Object.entries(tracks)) for (const [key, keys] of Object.entries(ch)) { (E.tracks[actor] ??= {})[key] = keys; n++; }
    changed(); status(`Imported ${n} tracks from ${from}.`);
  }
  function inbox() {
    const b = root.querySelector('[data-a=inbox]');
    try { const d = JSON.parse(localStorage.getItem(INBOX)); b.hidden = !d; if (d) b.textContent = `Import the last capture (${d.label ?? Object.keys(d.tracks).join(', ')})`; } catch { b.hidden = true; }
  }
  $('.importFile').addEventListener('change', async e => { const file = e.target.files[0]; if (!file) return; try { importTracks(JSON.parse(await file.text()), file.name); } catch (err) { status(err.message, true); } e.target.value = ''; });
  addEventListener('storage', e => { if (e.key === INBOX) inbox(); });
  inbox(); readout();
  // keep the playhead in step while the film plays
  (function follow() { draw(); setTimeout(() => requestAnimationFrame(follow), 120); })();
  status('Edits are checked as you make them and saved in this browser.');
}
