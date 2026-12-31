// Interactive Cinema Theater Mode for any Blockyland film (?theater, or window.__THEATER_CONFIG__).
// Renders the Three.js WebGL canvas directly (no per-frame 2D framebuffer copy), layers crisp HTML/CSS
// letterbox, title cards, bilingual subtitles, auto-hiding Netflix-style controls, chapter markers,
// instant streaming soundtrack.mp3 playback, Fast/Cinema/Ultra quality switching, and Pause-to-Orbit 3D camera.
import { guardGpuLoss } from './cineGpuLoss.js';
import * as T from 'three';
import { shutterTime } from './cineLens.js';
import { softShadowKernel } from './cineRender.js';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = k => { k = clamp(k); return k * k * (3 - 2 * k); };

export const formatTime = t => {
  const s = Math.max(0, Math.floor(t));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

/** Parse Theater Mode configuration from URL search params and optional window.__THEATER_CONFIG__. */
export function parseTheaterConfig(search = '', globalCfg = null, duration = 0) {
  const q = new URLSearchParams(search || '');
  const g = globalCfg && typeof globalCfg === 'object' ? globalCfg : {};
  const enabled = q.has('theater') || Boolean(globalCfg);
  const rawFrom = q.has('from') ? Number(q.get('from')) : (g.from != null ? Number(g.from) : 0);
  const rawTo = q.has('to') ? Number(q.get('to')) : (g.to != null ? Number(g.to) : duration);
  const from = Number.isFinite(rawFrom) ? Math.max(0, rawFrom) : 0;
  const to = Number.isFinite(rawTo) && rawTo > from ? (duration > 0 ? Math.min(duration, rawTo) : rawTo) : duration;
  const clipMode = (from > 0.01) || (duration > 0 && to < duration - 0.5);
  const quality = q.get('quality') || g.quality || 'cinema';
  const subs = q.get('subs') || g.subs || 'bi';
  const audioUrl = q.get('audio') || g.audio || null;
  const audioOffset = Number(q.get('audioOffset') ?? g.audioOffset ?? 0) || 0;
  // sound: 'auto' streams soundtrack.mp3 when the bundle has one and is otherwise silent (subtitles carry the lines);
  // 'mix' also mixes the film's soundtrack in the browser when there is no mp3 (minutes of CPU for a long film)
  const sound = q.get('sound') || g.sound || 'auto';
  const clipLabel = q.get('label') || g.clipLabel || (clipMode ? `Clip ${formatTime(from)}–${formatTime(to)}` : null);
  const rawT = q.has('t') ? Number(q.get('t')) : (g.startAt != null ? Number(g.startAt) : null);
  const startAt = Number.isFinite(rawT) ? clamp(rawT, from, to || Infinity) : null;
  const customChapters = Array.isArray(g.chapters) ? g.chapters : null;
  const compareToggle = Boolean(g.compareToggle);
  const skillHud = q.has('hud') ? q.get('hud') !== 'off' : Boolean(g.skillHud);
  const cameraMode = q.get('camera') ?? g.camera ?? null;
  // refine: a paused frame is drawn again with the export's renders (?refine=off, or refine: false, leaves it as played)
  const refine = q.has('refine') ? q.get('refine') !== 'off' : g.refine !== false;
  return { enabled, from, to, clipMode, quality, subs, audioUrl, audioOffset, clipLabel, startAt, customChapters, compareToggle, skillHud, cameraMode, sound, refine };
}

/** Build clickable chapter markers inside [from, to] from story.coldOpen, story.labels, and scene changes. */
export function buildChapters(story, shots, { from = 0, to = story?.duration ?? 0 } = {}) {
  const out = [];
  const add = (t, title, scene = '') => {
    if (t < from - .25 || t > to - .5) return;
    const tc = clamp(t, from, to);
    if (out.some(c => Math.abs(c.t - tc) < 4)) return;
    out.push({ t: tc, title, scene });
  };
  if (story?.coldOpen && from < story.coldOpen.length) add(from, 'Cold Open', 'coldOpen');
  for (const l of story?.labels ?? []) add(l.from, l.text, 'chapter');
  if (out.length < 3 && Array.isArray(shots)) {
    let prev = null;
    for (const sh of shots) {
      if (sh.scene !== prev) {
        add(sh.at, sh.name || sh.scene, sh.scene);
        prev = sh.scene;
      }
    }
  }
  out.sort((a, b) => a.t - b.t);
  return out;
}

/** When a line's subtitle goes: its voice and a .45 s tail, never into the next line. Opt-in, story.subsEndAtCut (with the
 *  Theater's shots): the tail also ends at the first cut after the voice has ended; a line still spoken across a cut keeps
 *  its subtitle over it. */
function subtitleEnd(story, l, i, shots) {
  const voice = l.start + (l.duration ?? l.est);
  let end = Math.min(voice + .45, (story.lines[i + 1]?.start ?? 999) - .05);
  if (story.subsEndAtCut && Array.isArray(shots)) for (const sh of shots) if (sh.at >= voice && sh.at < end) { end = sh.at; break; }
  return end;
}

/** Resolve active subtitle text & fade alpha at time t (matching claudeDirector.js). `shots` (the Theater's, each with
 *  `at`) is read only for story.subsEndAtCut. */
export function subtitleAt(story, t, shots = null) {
  if (!story || story.hideSubtitles) return null;
  const cold = story.coldOpen;
  if (cold && t < cold.length) {
    const clip = cold.clips.findLast(c => t >= c.at);
    const tt = clip ? clip.from + (t - clip.at) : Infinity;
    if (!clip || tt > clip.to || !clip.subs) return null;
    const line = story.lines.find(l => tt >= l.start && tt < l.start + (l.duration ?? l.est) + .3);
    if (!line) return null;
    return { en: line.en, zh: line.zh, narrator: !line.face, alpha: 1, isColdOpen: true };
  }
  const endCard = story.noEndCard ? Infinity : story.duration - 6.2;
  if (t >= endCard) return null;
  const line = story.lines.find((l, i) => t >= l.start && t < subtitleEnd(story, l, i, shots));
  if (!line) return null;
  const part = line.parts?.findLast(q => t >= line.start + q.at);
  const sub = part ?? line;
  const from = line.start + (part?.at ?? 0);
  return { en: sub.en, zh: sub.zh, narrator: !line.face, alpha: clamp((t - from) / .15), isColdOpen: false };
}

/** Spherical orbit + zoom + WASD pan step for paused 3D Director Cam. */
export function orbitStep(cam, { dx = 0, dy = 0, wheel = 0, moveFwd = 0, moveRight = 0, moveUp = 0 } = {}) {
  const look = [...cam.look];
  const off = [cam.pos[0] - look[0], cam.pos[1] - look[1], cam.pos[2] - look[2]];
  let dist = Math.hypot(off[0], off[1], off[2]) || 1;
  let yaw = Math.atan2(off[0], off[2]) - dx * .007;
  let pitch = clamp(Math.asin(clamp(off[1] / dist, -.98, .98)) + dy * .006, -1.25, 1.35);
  if (wheel) dist = clamp(dist * Math.exp(wheel * .0012), 1.2, 160);
  if (moveFwd || moveRight || moveUp) {
    const fwdX = -Math.sin(yaw), fwdZ = -Math.cos(yaw);
    const rgtX = Math.cos(yaw), rgtZ = -Math.sin(yaw);
    look[0] += fwdX * moveFwd + rgtX * moveRight;
    look[1] += moveUp;
    look[2] += fwdZ * moveFwd + rgtZ * moveRight;
  }
  const cp = Math.cos(pitch);
  const pos = [look[0] + Math.sin(yaw) * cp * dist, look[1] + Math.sin(pitch) * dist, look[2] + Math.cos(yaw) * cp * dist];
  return { pos, look, fov: cam.fov };
}

const THEATER_CSS = `
html,body{margin:0;padding:0;width:100%;height:100%;background:#050706;color:#f4eee0;overflow:hidden;font:14px/1.4 system-ui,-apple-system,"Segoe UI",sans-serif;-webkit-font-smoothing:antialiased}
.th-root{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:#050706;user-select:none}
.th-root.th-idle{cursor:none}
.th-stage{position:relative;width:min(100vw,calc(100vh * 16 / 9));height:min(100vh,calc(100vw * 9 / 16));background:#000;overflow:hidden;box-shadow:0 24px 100px rgba(0,0,0,.85)}
.th-webgl{position:absolute;inset:0;width:100%!important;height:100%!important;display:block;object-fit:contain}
.th-fx{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.th-vignette{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 53%,rgba(0,0,0,0) 40%,rgba(0,0,0,.38) 100%)}
.th-bar{position:absolute;left:0;right:0;height:5.3%;background:#0b0f0c;pointer-events:none;z-index:4;display:flex;align-items:center;justify-content:space-between;padding:0 2.3%;box-sizing:border-box}
.th-bar-top{top:0;font:600 clamp(9px,0.9vw,12px)/1 system-ui,sans-serif;letter-spacing:.08em;color:#cfc6b0}
.th-bar-bot{bottom:0}
.th-chapter{position:absolute;top:8.2%;left:3.1%;z-index:5;pointer-events:none;font:600 clamp(12px,1.2vw,18px)/1.2 "Microsoft YaHei",Georgia,serif;color:#f3dcae;text-shadow:0 2px 10px rgba(0,0,0,.9);opacity:0;transition:opacity .12s linear}
/* a label with kind: 'before' (a fault shown on purpose) or 'after' (its fix) wears a badge: the user took a "before" shot for the film's own work (2026-11-26) */
.th-chapter[data-kind]::before{display:block;width:max-content;margin-bottom:.35em;padding:.18em .6em;border-radius:.2em;font:800 clamp(16px,2vw,30px)/1.15 Arial,"Microsoft YaHei",sans-serif;letter-spacing:.04em;color:#fff;text-shadow:none}
.th-chapter[data-kind="before"]::before{content:"✗  BEFORE THE FIX  ·  a fault shown on purpose";background:#b3261e}
.th-chapter[data-kind="after"]::before{content:"✓  AFTER THE FIX";background:#1e7d3a}
.th-chapter[data-kind="before"]{color:#ffd2cc}
.th-title-card{position:absolute;inset:23% 0 auto 0;padding:2.5% 4%;text-align:center;background:linear-gradient(180deg,rgba(6,9,7,0),rgba(6,9,7,.66) 18%,rgba(6,9,7,.66) 82%,rgba(6,9,7,0));text-shadow:0 2px 10px rgba(0,0,0,.85);z-index:5;pointer-events:none;opacity:0}
.th-title-main{font:600 clamp(26px,5.2vw,78px)/1.08 Georgia,"Microsoft YaHei",serif;color:#fff8ea;text-shadow:0 4px 22px rgba(0,0,0,.9)}
.th-title-sub{margin-top:.8%;font:500 clamp(14px,2.1vw,30px)/1.2 Georgia,serif;letter-spacing:.26em;color:#f3d5a0;text-shadow:0 2px 14px rgba(0,0,0,.9)}
.th-title-tag{margin-top:.8%;font:italic clamp(11px,1.25vw,18px)/1.3 Georgia,serif;color:#efe6d2;text-shadow:0 2px 10px rgba(0,0,0,.9)}
.th-title-based{margin-top:1.6%;font:400 clamp(10px,1.05vw,15px)/1.3 Georgia,"Microsoft YaHei",serif;letter-spacing:.06em;color:#d6cbb0;text-shadow:0 2px 10px rgba(0,0,0,.9)}
.th-title-based:empty{display:none}
.th-subs{position:absolute;left:0;right:0;bottom:12.2%;padding:2.4% 5% 1.4%;text-align:center;z-index:6;pointer-events:none;background:linear-gradient(to bottom,rgba(6,10,7,0),rgba(6,10,7,.78));opacity:0;transition:bottom .22s ease}
.th-root.th-idle .th-subs{bottom:5.3%}
.th-sub-pri{font:500 clamp(15px,1.95vw,28px)/1.3 Georgia,"Microsoft YaHei",serif;color:#fff8ea;text-shadow:0 2px 12px rgba(0,0,0,.95)}
.th-sub-pri.th-narr{font-style:italic;color:#f2e8d2}
.th-sub-sec{margin-top:.25%;font:500 clamp(12px,1.5vw,21px)/1.3 "Microsoft YaHei",Georgia,sans-serif;color:#e6dcc4;text-shadow:0 2px 10px rgba(0,0,0,.95)}
.th-end{position:absolute;inset:5.3% 0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 8%;z-index:7;pointer-events:none;opacity:0;background:rgba(8,11,9,.64)}
.th-end-pri{font:italic 600 clamp(20px,2.8vw,40px)/1.3 Georgia,"Microsoft YaHei",serif;color:#fff6e4;text-shadow:0 3px 18px rgba(0,0,0,.9)}
.th-end-sec{margin-top:1%;font:500 clamp(14px,1.8vw,25px)/1.35 "Microsoft YaHei",Georgia,serif;color:#efd9ad;text-shadow:0 2px 12px rgba(0,0,0,.9)}
.th-end-tag{margin-top:2.2%;font:500 clamp(11px,1.25vw,18px)/1.2 Georgia,serif;letter-spacing:.35em;color:#d8ccb2;opacity:0}
.th-fade,.th-flash{position:absolute;inset:0;pointer-events:none;z-index:8;opacity:0}
.th-fade{background:#040605}
.th-flash{background:#fff4e2}
.th-splash{position:absolute;inset:0;z-index:12;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:radial-gradient(circle at 50% 50%,rgba(10,14,12,.38),rgba(4,6,5,.78));transition:opacity .25s ease}
.th-splash.th-hidden{opacity:0;pointer-events:none}
.th-big-play{width:84px;height:84px;border-radius:50%;border:2px solid rgba(255,245,220,.8);background:rgba(15,20,17,.75);color:#fff6e0;font-size:32px;cursor:pointer;display:flex;align-items:center;justify-content:center;padding-left:6px;box-shadow:0 12px 40px rgba(0,0,0,.7);transition:transform .15s ease,background .15s ease}
.th-big-play:hover{transform:scale(1.07);background:rgba(200,170,95,.88);color:#121611}
.th-splash-meta{font:500 13px/1.4 system-ui,sans-serif;color:#e4dcc8;background:rgba(8,12,10,.72);padding:6px 14px;border-radius:999px;border:1px solid rgba(255,255,255,.14);letter-spacing:.03em}
.th-splash-chapters{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;max-width:78%;margin-top:4px}
.th-chip{background:rgba(15,20,17,.78);color:#eadfc3;border:1px solid rgba(255,240,200,.22);border-radius:999px;padding:5px 12px;font-size:12px;cursor:pointer;transition:background .15s,border-color .15s}
.th-chip:hover{background:rgba(210,180,105,.28);border-color:rgba(243,213,160,.7)}
.th-orbit-pill{position:absolute;top:7.2%;left:50%;transform:translateX(-50%);z-index:14;display:none;align-items:center;gap:10px;background:rgba(12,16,14,.86);border:1px solid rgba(243,213,160,.45);border-radius:999px;padding:6px 14px;font-size:12px;color:#f7ecd2;backdrop-filter:blur(8px);white-space:nowrap}
.th-orbit-pill.th-on{display:flex}
.th-orbit-pill button{background:#e2c275;color:#141812;border:0;border-radius:999px;padding:4px 10px;font-weight:650;font-size:11px;cursor:pointer}
.th-fps{position:absolute;top:7.2%;right:2.4%;z-index:11;background:rgba(10,14,12,.72);border:1px solid rgba(255,255,255,.14);border-radius:6px;padding:3px 8px;font:600 11px/1.3 ui-monospace,Consolas,monospace;color:#bfe5a8;pointer-events:none;transition:opacity .25s}
.th-skill-hud{position:absolute;top:7.2%;left:2.4%;z-index:11;display:none;flex-direction:column;gap:4px;max-width:48%;pointer-events:none}
.th-skill-hud.th-on{display:flex}
.th-skill-bar{background:rgba(10,14,12,.78);border:1px solid rgba(255,255,255,.16);border-radius:6px;padding:4px 9px;font:600 11px/1.35 ui-monospace,Consolas,monospace;color:#d6e4cc;backdrop-filter:blur(6px)}
.th-skill-bar:empty{display:none}
.th-skill-imp{background:rgba(24,18,6,.9);border:1px solid #f4c85b;border-radius:6px;padding:5px 10px;font:700 12px/1.3 ui-monospace,Consolas,monospace;color:#ffe694;box-shadow:0 0 18px rgba(244,200,91,.45);display:none}
.th-skill-imp.th-hit{display:block}
.th-hud{position:absolute;left:0;right:0;bottom:0;z-index:15;padding:34px 18px 12px;background:linear-gradient(to top,rgba(5,7,6,.94) 0%,rgba(5,7,6,.68) 65%,rgba(5,7,6,0) 100%);transition:opacity .25s ease}
.th-root.th-idle .th-hud,.th-root.th-idle .th-fps{opacity:0;pointer-events:none}
.th-scrub-wrap{position:relative;height:20px;display:flex;align-items:center;cursor:pointer;margin-bottom:6px}
.th-track{position:relative;width:100%;height:5px;border-radius:3px;background:rgba(255,255,255,.22);overflow:visible;transition:height .12s}
.th-scrub-wrap:hover .th-track{height:7px}
.th-fill{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(90deg,#d4a94e,#f4d996);border-radius:3px;width:0%}
.th-thumb{position:absolute;top:50%;width:13px;height:13px;border-radius:50%;background:#fff6df;transform:translate(-50%,-50%) scale(0);box-shadow:0 1px 6px rgba(0,0,0,.7);transition:transform .12s}
.th-scrub-wrap:hover .th-thumb{transform:translate(-50%,-50%) scale(1)}
.th-tick{position:absolute;top:-3px;bottom:-3px;width:2px;background:rgba(255,255,255,.65);transform:translateX(-1px);pointer-events:none}
.th-tip{position:absolute;bottom:24px;transform:translateX(-50%);background:rgba(12,16,14,.92);color:#fff6e0;border:1px solid rgba(255,240,200,.25);border-radius:6px;padding:4px 9px;font-size:11px;white-space:nowrap;pointer-events:none;opacity:0;transition:opacity .1s}
.th-scrub-wrap:hover .th-tip{opacity:1}
.th-row{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:nowrap}
.th-grp{display:flex;align-items:center;gap:6px;flex:none}
.th-row>.th-grp:first-child{flex:1 1 auto;min-width:0}
.th-grp>.th-btn,.th-grp>.th-select{flex:none}
.th-btn{background:rgba(255,255,255,.09);color:#f3ece0;border:1px solid rgba(255,255,255,.14);border-radius:6px;padding:5px 10px;font:600 12px/1.2 system-ui,sans-serif;cursor:pointer;transition:background .12s,border-color .12s}
.th-btn:hover{background:rgba(255,255,255,.19);border-color:rgba(243,213,160,.55)}
.th-btn.th-active{background:#e2c275;color:#121611;border-color:#e2c275}
.th-time{font:600 12px/1 ui-monospace,Consolas,monospace;color:#e7dfc9;margin:0 4px;flex:none;min-width:13ch;white-space:nowrap}
.th-shot{font-size:12px;color:#b8c2ae;flex:0 1 260px;min-width:0;max-width:260px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.th-select{background:rgba(18,22,20,.9);color:#f3ece0;border:1px solid rgba(255,255,255,.18);border-radius:6px;padding:4px 8px;font:600 11px/1.2 system-ui,sans-serif;cursor:pointer}
`;

/**
 * Mount the interactive real-time Theater Mode player for a Blockyland film.
 * Called by claudeDirector.js when ?theater (or window.__THEATER_CONFIG__) is present.
 */
export async function mountTheater({
  story, stage, cine, shots, shotAt, poseFrame, lensFor, grade, overlay,
  buildAudio, audioDir, baseUrl = '/', config, setCamOverride, getLastCam,
}) {
  const style = document.createElement('style');
  style.textContent = THEATER_CSS;
  document.head.appendChild(style);

  const root = document.createElement('div');
  root.className = 'th-root';
  root.innerHTML = `
    <div class="th-stage">
      <canvas class="th-fx" width="1280" height="720"></canvas>
      <div class="th-vignette"></div>
      <div class="th-bar th-bar-top"><span class="th-brand"></span><span class="th-ep"></span></div>
      <div class="th-bar th-bar-bot"></div>
      <div class="th-chapter"></div>
      <div class="th-title-card"><div class="th-title-main"></div><div class="th-title-sub"></div><div class="th-title-tag"></div><div class="th-title-based"></div></div>
      <div class="th-subs"><div class="th-sub-pri"></div><div class="th-sub-sec"></div></div>
      <div class="th-end"><div class="th-end-pri"></div><div class="th-end-sec"></div><div class="th-end-tag"></div></div>
      <div class="th-flash"></div>
      <div class="th-fade"></div>
      <div class="th-fps">-- fps</div>
      <div class="th-skill-hud"><div class="th-skill-imp"></div><div class="th-skill-bar"></div></div>
      <div class="th-orbit-pill"><span>3D Director Cam · Drag to orbit · Wheel to zoom · WASD pan</span><button class="th-orbit-exit">Return to Film</button></div>
      <div class="th-splash">
        <button class="th-big-play" title="Play (Space)">▶</button>
        <div class="th-splash-meta"></div>
        <div class="th-splash-chapters"></div>
      </div>
      <div class="th-hud">
        <div class="th-scrub-wrap">
          <div class="th-track"><div class="th-fill"></div><div class="th-thumb"></div></div>
          <div class="th-tip">0:00</div>
        </div>
        <div class="th-row">
          <div class="th-grp">
            <button class="th-btn th-play" title="Play / Pause (Space)">▶ Play</button>
            <button class="th-btn th-restart" title="Restart">↺</button>
            <button class="th-btn th-back" title="-5s (Left Arrow)">-5s</button>
            <button class="th-btn th-fwd" title="+5s (Right Arrow)">+5s</button>
            <span class="th-time">0:00 / 0:00</span>
            <span class="th-shot"></span>
          </div>
          <div class="th-grp">
            <button class="th-btn th-compare-btn" style="display:none" title="Toggle Upgraded Camera+Rig vs Original"></button>
            <button class="th-btn th-skill-btn" style="display:none" title="Show live Hit-Stop, Shake, Punch-In & Rig HUD">Skill HUD</button>
            <button class="th-btn th-clip-toggle" style="display:none"></button>
            <select class="th-select th-subs-sel" title="Subtitles">
              <option value="bi">Subs: EN + ZH</option>
              <option value="en">Subs: English</option>
              <option value="zh">Subs: 中文</option>
              <option value="off">Subs: Off</option>
            </select>
            <select class="th-select th-qual-sel" title="Rendering quality">
              <option value="fast">Fast (60fps)</option>
              <option value="cinema">Cinema (Bloom+DOF)</option>
              <option value="ultra">Ultra (2× + AO)</option>
            </select>
            <select class="th-select th-speed-sel" title="Playback speed">
              <option value="0.5">0.5×</option>
              <option value="1" selected>1×</option>
              <option value="1.5">1.5×</option>
              <option value="2">2×</option>
            </select>
            <button class="th-btn th-orbit-btn" title="Pause & orbit 3D scene (O)">3D Orbit</button>
            <button class="th-btn th-mute" title="Mute (M)">🔊</button>
            <button class="th-btn th-fs" title="Fullscreen (F)">⛶</button>
          </div>
        </div>
      </div>
    </div>`;
  document.body.replaceChildren(root);

  const $ = s => root.querySelector(s);
  const stageEl = $('.th-stage');
  const webglCanvas = stage.renderer.domElement;
  webglCanvas.className = 'th-webgl'; guardGpuLoss(() => stopPlay());
  stageEl.prepend(webglCanvas);

  const fxCanvas = $('.th-fx');
  const fxInk = overlay ? fxCanvas.getContext('2d') : null;
  if (!overlay) fxCanvas.style.display = 'none';

  $('.th-brand').textContent = story.brand ?? 'BLOCKYLAND PICTURES  ·  THEATER';
  $('.th-ep').textContent = `${story.title}  ·  ${story.englishTitle}`;
  $('.th-title-main').textContent = story.title;
  $('.th-title-sub').textContent = story.englishTitle;
  $('.th-title-tag').textContent = story.tagline ?? '';
  $('.th-title-based').textContent = story.basedOn ?? '';
  if (story.moral) {
    $('.th-end-pri').textContent = story.english ? story.moral.en : story.moral.zh;
    $('.th-end-sec').textContent = story.english ? story.moral.zh : story.moral.en;
    $('.th-end-tag').textContent = story.englishTitle;
  }

  let clipFrom = config.from;
  let clipTo = config.to;
  let fullUnlocked = !config.clipMode;
  let subsMode = config.subs;
  let quality = cine ? config.quality : 'fast';
  let speed = 1;
  let position = clipFrom;
  let playing = false;
  // (a seek ends the warming behind the splash: its timer drew the poster frame again over the frame sought, so a probe
  //  that seeks with the splash still up got the poster's shot for its first frames; build-critic round 02, G01-01)
  let warmStopped = false;
  let orbitMode = false;
  let orbitCamState = null;

  $('.th-subs-sel').value = subsMode;
  $('.th-qual-sel').value = quality;
  if (!cine) $('.th-qual-sel').querySelectorAll('option:not([value="fast"])').forEach(o => { o.disabled = true; });

  const clipToggleBtn = $('.th-clip-toggle');
  function updateClipUI() {
    // A clip is its window and nothing else (the user, 2026-11-26: "there should not be a Full Film button for a theater
    // mode clip"): a clip bundle builds only what its window shows and carries only its stretch of the soundtrack.
    clipToggleBtn.style.display = 'none';
    const chapters = (!fullUnlocked && config.customChapters?.length)
      ? config.customChapters.filter(c => c.t >= clipFrom - .5 && c.t <= clipTo - .2)
      : buildChapters(story, shots, { from: clipFrom, to: clipTo });
    const track = $('.th-track');
    track.querySelectorAll('.th-tick').forEach(n => n.remove());
    const span = Math.max(.01, clipTo - clipFrom);
    for (const ch of chapters) {
      const tick = document.createElement('div');
      tick.className = 'th-tick';
      tick.style.left = `${((ch.t - clipFrom) / span) * 100}%`;
      track.appendChild(tick);
    }
    const chapWrap = $('.th-splash-chapters');
    chapWrap.replaceChildren();
    for (const ch of chapters.slice(0, 7)) {
      const b = document.createElement('button');
      b.className = 'th-chip';
      b.textContent = `${formatTime(ch.t)} · ${ch.title}`;
      b.onclick = e => { e.stopPropagation(); seekTo(ch.t); startPlay(); };
      chapWrap.appendChild(b);
    }
    const modeLabel = fullUnlocked ? `Full Film · ${formatTime(story.duration)}` : `${config.clipLabel} · Real-Time WebGL Cinema`;
    $('.th-splash-meta').textContent = `${modeLabel} · Space to play · Drag when paused to orbit 3D`;
    return chapters;
  }
  let chapters = updateClipUI();

  // One render a frame cannot average a blur or a shadow's edge smooth, as the export's sixteen do. The Cinema and Ultra
  // presets draw both another way (cineRender.js): the depth of field as a gather blur (settings.lensGather), every
  // shadow edge with sixteen fixed taps instead of five turned by noise at each pixel (softShadowKernel: a negative
  // shadow.radius), the key's shadow map fitted to the shot where a look rig lights it (settings.shadowFit, cineLook.js),
  // and film grain kept to one step of the display (settings.grainMax). The user's note of 2026-11-26 on a close-up in
  // the Cinema preset: "background is like look through a semi transparent glass ... a lot of small triangular spike
  // patterns".
  const softShadows = cine ? softShadowKernel() : false, sunShadow = stage.sun?.shadow ?? null, sunRadius = sunShadow?.radius ?? 1;
  let still = null, lastFrame = null; // the paused frame being refined (below)
  let linearOutput;
  function setLinearOutput(linear) {
    if (linear === linearOutput) return;
    linearOutput = linear;
    stage.scene.traverse(o => { if (o.material?.uniforms?.linearOut) o.material.uniforms.linearOut.value = linear ? 1 : 0; });
  }
  // Quality presets: Fast (direct WebGL), Cinema (1-sample bloom+DOF+16-step shafts), Ultra (2-sample+AO+28-step)
  function applyQuality(mode) {
    quality = cine ? mode : 'fast';
    $('.th-qual-sel').value = quality;
    setLinearOutput(quality !== 'fast' && Boolean(cine));
    if (cine && quality === 'cinema') {
      cine.settings.samples = 1;
      cine.settings.aoIntensity = 0;
      cine.settings.shaftSteps = 16;
    } else if (cine && quality === 'ultra') {
      cine.settings.samples = 2;
      cine.settings.aoIntensity = .75;
      cine.settings.shaftSteps = 28;
    }
    if (cine) {
      const drawn = quality !== 'fast';
      cine.settings.lensGather = drawn; cine.settings.grainMax = drawn ? .004 : undefined;
      cine.settings.shadowFit = drawn ? { kernel: softShadows } : undefined;
      if (softShadows && sunShadow) sunShadow.radius = drawn ? -Math.max(1.5, Math.abs(sunRadius)) : sunRadius;
    }
    still = null;
  }
  applyQuality(quality);

  // Streaming audio (<audio> from soundtrack.mp3) when the bundle has one; otherwise silent unless ?sound=mix asks for the
  // soundtrack to be mixed in the browser (THEATER_MODE.md, "Sound": a soundtrack is made only when asked for)
  let audioMode = 'probing'; // 'stream' | 'synth' | 'none'
  let streamEl = null;
  let synthBuf = null, synthCtx = null, synthSrc = null, playClock = 0, synthPending = null;
  let muted = false;

  const defaultMp3 = config.audioUrl || (audioDir ? `${baseUrl}${audioDir.replace(/^\//, '').replace(/\/audio\/?$/, '')}/soundtrack.mp3` : null);
  async function initAudio() {
    if (defaultMp3) {
      try {
        const res = await fetch(defaultMp3, { method: 'HEAD' });
        if (res.ok) {
          streamEl = new Audio(defaultMp3);
          streamEl.preload = 'auto';
          streamEl.muted = muted;
          streamEl.playbackRate = speed;
          audioMode = 'stream';
          return 'stream';
        }
      } catch { /* no soundtrack file */ }
    }
    audioMode = config.sound === 'mix' ? 'synth' : 'none';
    return audioMode;
  }
  const audioReady = initAudio();

  // Frame render metrics for live FPS HUD
  let framesRendered = 0, fpsEMA = 60, msEMA = 16, lastRenderStamp = performance.now();

  // A paused frame is refined. The user reviews by pausing, and a frame of one render is a sketch of the export's
  // frame of sixteen: so once the picture has stood still for STILL.after ms it is drawn again with the export's
  // renders (lens, sun, sub-pixel and shutter positions, its ambient occlusion and its 40 air steps: cine.still), a
  // few renders a tick so the page stays live, and shown when all are in. Anything that draws a frame (play, a seek,
  // a setting, the orbit camera) starts it over. `still` is the frame on screen while paused: { t, shot, since, stepper, done }.
  // Each of the sixteen is blurred with the gather blur, not the export's eight taps (cine.settings.stillGather = false
  // for those): measured on the look test's close-up, the refined background is then as smooth as the playing one
  // (roughness 0.0037 against 0.0080 with the export's taps, and 0.0030-0.0034 for the reference's).
  const STILL = { samples: 16, after: 180, budget: 24, ao: story.cine?.ao?.intensity ?? .85, shaftSteps: story.cine?.shaftSteps ?? story.cine?.shafts?.steps ?? 40 };
  function armStill() { still = lastFrame && config.refine && cine?.still && quality !== 'fast' ? { ...lastFrame, since: performance.now(), stepper: null, done: false, ms: 0 } : null; }
  function refineStill(now) {
    if (!still || still.done || now - still.since < STILL.after) return;
    const { t, shot } = still, keep = { ao: cine.settings.aoIntensity, steps: cine.settings.shaftSteps };
    cine.settings.aoIntensity = STILL.ao; cine.settings.shaftSteps = STILL.shaftSteps;
    try {
      still.stepper ??= cine.still(dt => { const ts = shutterTime(t, dt, shot); return lensFor(shot, poseFrame(ts, shot), ts); }, { seed: Math.round(t * story.fps), samples: STILL.samples, gather: cine.settings.stillGather !== false });
      const t0 = performance.now();
      while (!still.stepper.step(1) && performance.now() - t0 < STILL.budget);
      if (still.stepper.done) { still.done = true; still.ms = Math.round(performance.now() - still.since); fpsEl.textContent = `still · ${still.stepper.samples} renders · ${quality}`; }
      else fpsEl.textContent = `refining ${still.stepper.drawn}/${still.stepper.samples} · ${quality}`;
    } finally { cine.settings.aoIntensity = keep.ao; cine.settings.shaftSteps = keep.steps; }
  }
  const fpsEl = $('.th-fps');
  let prevGrade = '';

  function render3D(t, shot) {
    const t0 = performance.now();
    const lensOnly = Boolean(cine && quality === 'fast' && shot.fastFocus && !orbitMode);
    setLinearOutput(Boolean(cine && (quality !== 'fast' || lensOnly)));
    if (lensOnly) {
      cine.render(() => lensFor(shot, poseFrame(t, shot), t), { lensOnly: true });
    } else if (quality === 'fast' || !cine) {
      poseFrame(t, shot);
      stage.renderer.setRenderTarget(null);
      stage.renderer.render(stage.scene, stage.camera);
    } else {
      // a shot may ask for a shutter on its own fast frames (shot.smear: t => samples; cineShots.js smearOf): a whip-pan is a
      // smear, and at this preset's one sample a frame it was a run of sharp frames. A shot without `smear` is drawn as before.
      const keep = cine.settings.samples, want = typeof shot.smear === 'function' ? Math.min(8, Math.round(shot.smear(t)) || 0) : 0;
      if (want > keep) cine.settings.samples = want;
      cine.render(dt => { const ts = shutterTime(t, dt, shot); return lensFor(shot, poseFrame(ts, shot), ts); }, { seed: Math.round(t * story.fps) }); // no sample outside the shot (cineLens.js shutterTime)
      cine.settings.samples = keep;
    }
    lastFrame = { t, shot };
    if (playing) still = null; else armStill();
    const g = grade(shot.scene);
    if (g !== prevGrade) { webglCanvas.style.filter = g === 'none' ? '' : g; prevGrade = g; }
    if (fxInk) {
      fxInk.clearRect(0, 0, 1280, 720);
      overlay(fxInk, t, shot);
    }
    const dtMs = performance.now() - t0;
    if (framesRendered === 1) msEMA = dtMs; // skip frame 0 shader compile spike
    else if (framesRendered > 1) msEMA = msEMA * .85 + dtMs * .15;
    const now = performance.now(), wall = Math.max(1, now - lastRenderStamp);
    lastRenderStamp = now;
    if (playing) fpsEMA = fpsEMA * .9 + (1000 / wall) * .1;
    framesRendered++;
    const shownFps = playing ? Math.round(fpsEMA) : Math.min(60, Math.round(1000 / Math.max(1, msEMA)));
    fpsEl.textContent = framesRendered < 2 ? `${quality} ready` : `${shownFps} fps · ${msEMA.toFixed(1)} ms · ${quality}`;
  }

  function updateHUD(t, shot, isColdOpen, coldClip, coldT) {
    const span = Math.max(.01, clipTo - clipFrom);
    const pct = clamp((t - clipFrom) / span) * 100;
    $('.th-fill').style.width = `${pct}%`;
    $('.th-thumb').style.left = `${pct}%`;
    $('.th-time').textContent = `${formatTime(t)} / ${formatTime(clipTo)}`;
    $('.th-shot').textContent = isColdOpen ? `Cold Open · ${shot?.name ?? ''}` : (shot?.name ?? '');

    // Cut flash & fade
    let fade = 0, flash = 0;
    if (isColdOpen) {
      if (!coldClip || coldT > coldClip.to) {
        fade = 1;
      } else {
        const cut = t - coldClip.at;
        if (cut < .07 && coldClip.at > 0) flash = .55 * (1 - cut / .07);
        const isLast = coldClip === story.coldOpen.clips.at(-1);
        fade = Math.max(1 - ease(t / .2), ease((coldT - coldClip.to + .3) / .3) * (isLast ? 1 : 0));
      }
    } else {
      const open = t - (story.coldOpen?.length ?? 0);
      const fadeInDur = story.fadeIn ?? .8, fadeOutDur = story.fadeOut ?? 1.2;
      fade = Math.max(fadeInDur > 0 ? 1 - ease(open / fadeInDur) : 0, fadeOutDur > 0 ? ease((t - story.duration + fadeOutDur) / fadeOutDur) : 0);
      if (t > clipTo - .35 && !fullUnlocked) fade = Math.max(fade, ease((t - (clipTo - .35)) / .35));
      // Subtle dissolve veil across dissolve boundaries
      const next = shots[shots.indexOf(shot) + 1];
      const inc = next?.dissolve && t > next.at - next.dissolve / 2 ? next : null;
      const out = shot.dissolve && t < shot.at + shot.dissolve / 2 ? shot : null;
      if (inc || out) {
        const into = inc ?? out;
        const mix = ease((t - (into.at - into.dissolve / 2)) / into.dissolve);
        fade = Math.max(fade, Math.sin(mix * Math.PI) * .35);
      }
    }
    $('.th-fade').style.opacity = fade > .005 ? fade.toFixed(3) : '0';
    $('.th-flash').style.opacity = flash > .005 ? flash.toFixed(3) : '0';

    // Title card
    const open = t - (story.coldOpen?.length ?? 0);
    const titleAlpha = !isColdOpen && open >= 0 && open < 5.6 && !story.noTitle
      ? ease((open - .5) / 1) * (1 - ease((open - 4.6) / .9)) : 0;
    $('.th-title-card').style.opacity = titleAlpha > .005 ? titleAlpha.toFixed(3) : '0';

    // Chapter label
    const activeLab = !isColdOpen ? (story.labels ?? []).find(l => t > l.from && t < l.to) : null;
    const labEl = $('.th-chapter');
    if (activeLab) {
      labEl.textContent = activeLab.text;
      if (activeLab.kind) labEl.dataset.kind = activeLab.kind; else delete labEl.dataset.kind;
      // a badged label (kind) is up for its whole stretch: a slow fade left a 1.7 s "before" shot without its badge for most of it
      const fadeIn = activeLab.kind ? .15 : 1, fadeOut = activeLab.kind ? .15 : .8;
      labEl.style.opacity = Math.min(ease((t - activeLab.from) / fadeIn), 1 - ease((t - activeLab.to + fadeOut) / fadeOut)).toFixed(3);
    } else {
      labEl.style.opacity = '0';
    }

    // Subtitles
    const sub = subsMode === 'off' ? null : subtitleAt(story, t, shots);
    const subEl = $('.th-subs');
    if (sub && sub.alpha > .01) {
      const pri = $('.th-sub-pri'), sec = $('.th-sub-sec');
      const priText = subsMode === 'en' ? sub.en : subsMode === 'zh' ? sub.zh : (story.english ? sub.en : sub.zh);
      const secText = subsMode === 'bi' ? (story.english ? sub.zh : sub.en) : '';
      pri.textContent = priText || '';
      pri.classList.toggle('th-narr', Boolean(sub.narrator));
      sec.textContent = secText || '';
      sec.style.display = secText ? '' : 'none';
      subEl.style.opacity = sub.alpha.toFixed(3);
    } else {
      subEl.style.opacity = '0';
    }

    // End card
    const endCard = story.noEndCard ? Infinity : story.duration - 6.2;
    const endEl = $('.th-end');
    if (!isColdOpen && t > endCard && story.moral) {
      endEl.style.opacity = ease((t - endCard) / 1.6).toFixed(3);
      $('.th-end-tag').style.opacity = ease((t - endCard - 2.2) / 1.2).toFixed(3);
    } else {
      endEl.style.opacity = '0';
    }

    // Optional live Camera & Rig Skill HUD (shows active Hit-Stop, Shake, Punch-In, Shot Pace, and Rig features)
    if (skillHudOn && typeof window.pilot?.skillTelemetry === 'function') {
      const tel = window.pilot.skillTelemetry(t);
      const impEl = $('.th-skill-imp'), barEl = $('.th-skill-bar');
      if (tel.impact) {
        const stopTxt = tel.hitStop ? `⚡ HIT-STOP ${tel.hitStop.frames}f (${tel.hitStop.ms}ms) · ` : '💥 ';
        impEl.textContent = `${stopTxt}${tel.impact.label} · SHAKE + PUNCH ${tel.impact.punchPct}% · ROLL ${tel.impact.rollDeg}°`;
        impEl.classList.add('th-hit');
      } else {
        impEl.classList.remove('th-hit');
      }
      const modeTag = tel.mode === 'v2' ? 'Camera v2 (impactCam + hitStop)' : 'Before (Original v1)';
      const rigTxt = tel.rigTags.length ? ` · Rig: ${tel.rigTags.join(' · ')}` : '';
      barEl.textContent = `${modeTag} · Shot "${tel.shotName}" (${tel.shotLen}s)${rigTxt}`;
    }
  }

  function renderTheaterFrame(t) {
    t = clamp(t, 0, story.duration);
    position = t;
    const cold = story.coldOpen;
    if (cold && t < cold.length) {
      const clip = cold.clips.findLast(c => t >= c.at);
      const tt = clip ? clip.from + (t - clip.at) : Infinity;
      const shot = clip && tt <= clip.to ? shotAt(tt) : null;
      if (shot) render3D(tt, shot);
      updateHUD(t, shot, true, clip, tt);
      return { time: t, shot: shot ? `cold open: ${shot.name}` : 'cold open (black)', scene: shot?.scene ?? null };
    }
    const shot = shotAt(t);
    render3D(t, shot);
    updateHUD(t, shot, false, null, 0);
    return { time: t, shot: shot.name, scene: shot.scene };
  }

  function stopPlay() {
    playing = false;
    armStill();
    streamEl?.pause();
    try { synthSrc?.stop(); } catch {}
    synthSrc = null;
    $('.th-play').textContent = '▶ Play';
    resetIdle();
  }

  async function startPlay() {
    exitOrbit(false);
    if (position >= clipTo - .05) position = clipFrom;
    $('.th-splash').classList.add('th-hidden');
    // draw the first frame and let the GPU finish compiling it before the sound and the clock start, or a slow first
    // frame (shaders for a new scene) lets the clock run past the cold open while the picture is still frozen
    renderTheaterFrame(position);
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    await audioReady;
    if (audioMode === 'stream' && streamEl) {
      streamEl.currentTime = Math.max(0, position - config.audioOffset);
      streamEl.playbackRate = speed;
      streamEl.muted = muted;
      try { await streamEl.play(); } catch { /* autoplay policy */ }
      playClock = performance.now() / 1000 - position / speed;
    } else if (audioMode === 'synth') {
      // Never hold the picture for the mix: a long film's soundtrack can take minutes to synthesize, so the film plays
      // at once and the sound joins, in sync, as soon as it is ready (ship a soundtrack.mp3 for sound from frame one)
      synthCtx ??= new AudioContext();
      await synthCtx.resume();
      playClock = performance.now() / 1000 - position / speed;
      const startSynth = () => {
        if (!playing || !synthBuf) return;
        try { synthSrc?.stop(); } catch {}
        synthSrc = synthCtx.createBufferSource();
        synthSrc.buffer = synthBuf;
        synthSrc.playbackRate.value = speed;
        const gain = synthCtx.createGain();
        gain.gain.value = muted ? 0 : 1;
        synthSrc.connect(gain).connect(synthCtx.destination);
        synthSrc.start(0, Math.max(0, (performance.now() / 1000 - playClock) * speed));
      };
      if (synthBuf) queueMicrotask(startSynth);
      else {
        $('.th-shot').textContent = 'Playing; the soundtrack joins when it is mixed…';
        synthPending ??= buildAudio().then(b => { synthBuf = b; return b; });
        synthPending.then(() => startSynth());
      }
    } else {
      playClock = performance.now() / 1000 - position / speed;
    }
    playing = true;
    $('.th-play').textContent = '❚❚ Pause';
    resetIdle();
  }

  function seekTo(t) {
    warmStopped = true;
    t = clamp(t, clipFrom, clipTo);
    const wasPlaying = playing;
    if (wasPlaying) stopPlay();
    position = t;
    renderTheaterFrame(position);
    if (wasPlaying) startPlay();
  }

  // Interactive Pause-to-Orbit 3D Director Cam
  function enterOrbit() {
    if (orbitMode) return;
    if (playing) stopPlay();
    $('.th-splash').classList.add('th-hidden');
    orbitMode = true;
    const cur = getLastCam();
    orbitCamState = cur ? { pos: [...cur.pos], look: [...cur.look], fov: cur.fov } : { pos: [0, 6, 12], look: [0, 1, 0], fov: 46 };
    setCamOverride(orbitCamState);
    $('.th-orbit-pill').classList.add('th-on');
    $('.th-orbit-btn').classList.add('th-active');
    renderTheaterFrame(position);
  }
  function exitOrbit(rerender = true) {
    if (!orbitMode) return;
    orbitMode = false;
    orbitCamState = null;
    setCamOverride(null);
    $('.th-orbit-pill').classList.remove('th-on');
    $('.th-orbit-btn').classList.remove('th-active');
    if (rerender) renderTheaterFrame(position);
  }

  // Drag-to-orbit on stage when paused or in orbit mode
  let dragging = false, lastX = 0, lastY = 0;
  webglCanvas.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    if (playing) return; // a click pauses (the stage's click handler below); a press alone does nothing
    dragging = true; lastX = e.clientX; lastY = e.clientY;
    webglCanvas.setPointerCapture(e.pointerId);
  });
  webglCanvas.addEventListener('pointermove', e => {
    if (!dragging) return;
    const dx = e.clientX - lastX, dy = e.clientY - lastY;
    if (!orbitMode && Math.hypot(dx, dy) > 4) enterOrbit();
    if (!orbitMode) return;
    lastX = e.clientX; lastY = e.clientY;
    orbitCamState = orbitStep(orbitCamState, { dx, dy });
    setCamOverride(orbitCamState);
    renderTheaterFrame(position);
  });
  webglCanvas.addEventListener('pointerup', () => { dragging = false; });
  webglCanvas.addEventListener('wheel', e => {
    if (!orbitMode) return;
    e.preventDefault();
    orbitCamState = orbitStep(orbitCamState, { wheel: e.deltaY });
    setCamOverride(orbitCamState);
    renderTheaterFrame(position);
  }, { passive: false });

  // Click anywhere on the picture to play or pause, double-click for fullscreen, as on YouTube (the two clicks of a
  // double-click toggle twice, so the play state is unchanged). A drag is not a click: it orbits when paused.
  let clickDown = null;
  const onControl = e => e.target.closest?.('.th-hud, button, select, .th-orbit-pill, .th-splash-chapters');
  stageEl.addEventListener('pointerdown', e => { clickDown = { x: e.clientX, y: e.clientY }; }, true);
  stageEl.addEventListener('click', e => {
    if (onControl(e) || !clickDown || Math.hypot(e.clientX - clickDown.x, e.clientY - clickDown.y) > 4) return;
    if (!$('.th-splash').classList.contains('th-hidden')) $('.th-big-play').click();
    else if (playing) stopPlay();
    else startPlay();
  });
  stageEl.addEventListener('dblclick', e => { if (!onControl(e)) $('.th-fs').click(); });

  // Auto-hide controls after 2.5 s while playing
  let idleTimer = null;
  function resetIdle() {
    root.classList.remove('th-idle');
    clearTimeout(idleTimer);
    if (playing) idleTimer = setTimeout(() => root.classList.add('th-idle'), 2500);
  }
  root.addEventListener('mousemove', resetIdle);

  // Controls wiring
  // the big Play button hides the controls at once, so the cold open plays clean from 0:00 (a mouse move shows them)
  // (after startPlay, whose resetIdle would show them again)
  $('.th-big-play').onclick = async () => { root.classList.add('th-idle'); await startPlay(); clearTimeout(idleTimer); root.classList.add('th-idle'); };
  $('.th-play').onclick = () => (playing ? stopPlay() : startPlay());
  $('.th-restart').onclick = () => { seekTo(clipFrom); startPlay(); };
  $('.th-back').onclick = () => seekTo(position - 5);
  $('.th-fwd').onclick = () => seekTo(position + 5);
  $('.th-subs-sel').onchange = e => { subsMode = e.target.value; renderTheaterFrame(position); };
  $('.th-qual-sel').onchange = e => { applyQuality(e.target.value); renderTheaterFrame(position); };
  $('.th-speed-sel').onchange = e => {
    speed = Number(e.target.value) || 1;
    if (streamEl) streamEl.playbackRate = speed;
    if (playing) playClock = performance.now() / 1000 - position / speed;
  };
  $('.th-orbit-btn').onclick = () => (orbitMode ? exitOrbit() : enterOrbit());
  $('.th-orbit-exit').onclick = () => exitOrbit();
  $('.th-mute').onclick = () => {
    muted = !muted;
    if (streamEl) streamEl.muted = muted;
    $('.th-mute').textContent = muted ? '🔇' : '🔊';
  };
  $('.th-fs').onclick = () => {
    if (!document.fullscreenElement) root.requestFullscreen?.().catch(() => {});
    else document.exitFullscreen?.().catch(() => {});
  };
  clipToggleBtn.onclick = () => {
    fullUnlocked = !fullUnlocked;
    clipFrom = fullUnlocked ? 0 : config.from;
    clipTo = fullUnlocked ? story.duration : config.to;
    chapters = updateClipUI();
    position = clamp(position, clipFrom, clipTo);
    renderTheaterFrame(position);
  };

  // Scrub bar with live chapter/shot hover tooltip
  const scrubWrap = $('.th-scrub-wrap'), tip = $('.th-tip');
  let scrubbing = false;
  const timeFromEvent = e => {
    const r = scrubWrap.getBoundingClientRect();
    const k = clamp((e.clientX - r.left) / Math.max(1, r.width));
    return clipFrom + k * (clipTo - clipFrom);
  };
  scrubWrap.addEventListener('pointerdown', e => { scrubbing = true; scrubWrap.setPointerCapture(e.pointerId); seekTo(timeFromEvent(e)); });
  scrubWrap.addEventListener('pointermove', e => {
    const t = timeFromEvent(e);
    const r = scrubWrap.getBoundingClientRect();
    tip.style.left = `${clamp(e.clientX - r.left, 36, r.width - 36)}px`;
    const sh = story.coldOpen && t < story.coldOpen.length ? { name: 'Cold Open' } : shotAt(t);
    tip.textContent = `${formatTime(t)} · ${sh?.name ?? ''}`;
    if (scrubbing) seekTo(t);
  });
  scrubWrap.addEventListener('pointerup', () => { scrubbing = false; });

  // Keyboard shortcuts
  const held = new Set();
  window.addEventListener('keydown', e => {
    if (e.target.tagName === 'SELECT' || e.target.tagName === 'INPUT') return;
    if (e.code === 'Space') { e.preventDefault(); playing ? stopPlay() : startPlay(); }
    else if (e.code === 'ArrowLeft') { e.preventDefault(); seekTo(position - 5); }
    else if (e.code === 'ArrowRight') { e.preventDefault(); seekTo(position + 5); }
    else if (e.key === ',' && !playing) seekTo(position - 1 / story.fps);
    else if (e.key === '.' && !playing) seekTo(position + 1 / story.fps);
    else if (e.key === 'f' || e.key === 'F') $('.th-fs').click();
    else if (e.key === 'm' || e.key === 'M') $('.th-mute').click();
    else if (e.key === 'o' || e.key === 'O') (orbitMode ? exitOrbit() : enterOrbit());
    else if (orbitMode && ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyQ', 'KeyE'].includes(e.code)) held.add(e.code);
  });
  window.addEventListener('keyup', e => held.delete(e.code));

  // Main real-time loop
  let prevTick = performance.now();
  function tick(now) {
    const dt = Math.min(.1, (now - prevTick) / 1000);
    prevTick = now;
    if (playing) {
      if (audioMode === 'stream' && streamEl && !streamEl.paused && Number.isFinite(streamEl.currentTime)) {
        position = streamEl.currentTime + config.audioOffset;
      } else {
        position = (now / 1000 - playClock) * speed;
      }
      if (position >= clipTo) {
        position = clipTo;
        renderTheaterFrame(position);
        stopPlay();
      } else {
        const r0 = performance.now();
        renderTheaterFrame(position);
        // a slow frame (a new scene compiling) holds the clock and the sound where the picture is, so playback never
        // jumps ahead of what was seen
        const slow = (performance.now() - r0) / 1000;
        if (slow > .25) {
          if (audioMode === 'stream' && streamEl && !streamEl.paused) streamEl.currentTime = Math.max(0, position - config.audioOffset);
          else if (audioMode !== 'synth') playClock += slow / speed;
        }
      }
    } else if (orbitMode && held.size) {
      const step = 7 * dt;
      const moveFwd = (held.has('KeyW') ? step : 0) - (held.has('KeyS') ? step : 0);
      const moveRight = (held.has('KeyD') ? step : 0) - (held.has('KeyA') ? step : 0);
      const moveUp = (held.has('KeyE') ? step : 0) - (held.has('KeyQ') ? step : 0);
      orbitCamState = orbitStep(orbitCamState, { moveFwd, moveRight, moveUp });
      setCamOverride(orbitCamState);
      renderTheaterFrame(position);
    }
    if (!playing) refineStill(now);
    requestAnimationFrame(tick);
  }

  let skillHudOn = config.skillHud;
  const skillHudEl = $('.th-skill-hud'), skillBtn = $('.th-skill-btn'), compareBtn = $('.th-compare-btn');
  if (config.skillHud || config.compareToggle) {
    skillBtn.style.display = '';
    skillBtn.classList.toggle('th-active', skillHudOn);
    skillHudEl.classList.toggle('th-on', skillHudOn);
    skillBtn.onclick = () => {
      skillHudOn = !skillHudOn;
      skillBtn.classList.toggle('th-active', skillHudOn);
      skillHudEl.classList.toggle('th-on', skillHudOn);
      renderTheaterFrame(position);
    };
  }
  if (config.compareToggle) {
    const isV2 = config.cameraMode === 'v2';
    compareBtn.style.display = '';
    compareBtn.classList.toggle('th-active', isV2);
    compareBtn.textContent = isV2 ? 'Mode: After (v2) ⇄ Before' : 'Mode: Before (v1) ⇄ After (v2)';
    compareBtn.onclick = () => {
      const nextQ = new URLSearchParams(location.search);
      nextQ.set('camera', isV2 ? 'off' : 'v2');
      nextQ.set('t', position.toFixed(2));
      location.search = '?' + nextQ.toString();
    };
  }

  // A reload (a new build pushed by serve.mjs, Vite's reload on `npm run dev`, or F5) comes back to the same moment:
  // the position is kept per tab in sessionStorage when the page goes away. Paused there, with a note, because the
  // browser may refuse to start the sound without a click.
  const resumeKey = `theater-resume:${location.pathname}`;
  let resume = null;
  try {
    const saved = JSON.parse(sessionStorage.getItem(resumeKey) || 'null');
    sessionStorage.removeItem(resumeKey);
    if (saved && Number.isFinite(saved.t) && Date.now() - saved.savedAt < 30 * 60e3 && config.startAt == null
      && saved.t >= clipFrom && saved.t <= clipTo) resume = saved;
  } catch {}
  window.addEventListener('pagehide', () => {
    try { sessionStorage.setItem(resumeKey, JSON.stringify({ t: position, playing, savedAt: Date.now() })); } catch {}
  });
  if (resume) config.startAt = resume.t;

  // Show an atmospheric 3D poster frame behind the splash screen (or jump straight to ?t= if specified)
  if (config.startAt != null) {
    $('.th-splash').classList.add('th-hidden');
    renderTheaterFrame(config.startAt);
    if (resume) {
      const note = document.createElement('div');
      note.textContent = `Updated · ${formatTime(resume.t)} · ${resume.playing ? 'Space to continue' : 'Space to play'}`;
      note.style.cssText = 'position:absolute;left:50%;top:14%;transform:translateX(-50%);padding:8px 16px;border-radius:6px;'
        + 'background:rgba(0,0,0,.72);color:#fff;font:600 15px system-ui,sans-serif;z-index:50;pointer-events:none;transition:opacity .6s';
      $('.th-stage').appendChild(note);
      setTimeout(() => { note.style.opacity = '0'; }, 3500);
      setTimeout(() => note.remove(), 4200);
    }
  } else {
    const posterT = (story.posterTime != null && story.posterTime >= clipFrom && story.posterTime <= clipTo)
      ? story.posterTime : Math.min(clipTo - 1, clipFrom + 4.5);
    const showPoster = () => {
      renderTheaterFrame(posterT);
      $('.th-fade').style.opacity = '0';
      $('.th-subs').style.opacity = '0';
      position = clipFrom;
      $('.th-time').textContent = `${formatTime(clipFrom)} / ${formatTime(clipTo)}`;
      $('.th-fill').style.width = '0%';
    };
    showPoster();
    // warm the opening behind the splash, after the poster is up and one place per idle moment, so the page is ready
    // at once: each place the cold open cuts to compiles its shaders on its first draw (seconds on a cold GPU). Play
    // stops the warming; a place not yet warmed is caught by the slow-frame hold in tick(), which keeps the clock on
    // the picture.
    const warm = [clipFrom, ...(story.coldOpen?.clips ?? []).map(c => c.at + .1)].filter(t => t >= clipFrom && t <= clipTo && Math.abs(t - posterT) > .5);
    const warmNext = () => {
      if (warmStopped || playing || orbitMode || !warm.length || !$('.th-splash') || $('.th-splash').classList.contains('th-hidden')) return;
      renderTheaterFrame(warm.shift());
      showPoster();
      setTimeout(warmNext, 60);
    };
    setTimeout(warmNext, 300);
  }
  requestAnimationFrame(tick);

  return {
    renderFrame: renderTheaterFrame,
    play: startPlay,
    pause: stopPlay,
    seek: seekTo,
    setQuality: q => { applyQuality(q); renderTheaterFrame(position); },
    setSubs: m => { subsMode = m; $('.th-subs-sel').value = m; renderTheaterFrame(position); },
    enterOrbit,
    exitOrbit,
    get chapters() { return chapters; },
    getMetrics: () => ({
      fps: +fpsEMA.toFixed(1),
      frameMs: +msEMA.toFixed(1),
      framesRendered,
      quality,
      audioMode,
      position: +position.toFixed(2),
      clipFrom,
      clipTo,
      orbitMode,
      still: still ? { drawn: still.stepper?.drawn ?? 0, samples: STILL.samples, done: still.done, ms: still.ms } : null,
    }),
  };
}
