// Mix a film's soundtrack in short segments instead of in one pass: minutes instead of hours.
//
//   node film/scripts/export-soundtrack-fast.mjs <page.html> <out.wav> [--seg=30] [--tail=40] [--pages=2] [--port=3041]
//
// Why: in Chromium's OfflineAudioContext every audio node connected to the output costs time for the whole length of
// the render, whether it is playing or not (measured: 2,000 node chains that never start cost more than 2,000 that
// play 0.2 s each; 60 s of render for 20 s of audio). A film's soundtrack schedules every cue of the film up front,
// so a 12-minute mix costs (all nodes) × 12 minutes: episode 2's 50,000 nodes took 2 h 26 min.
//
// How: the page's own mixer (window.pilot.mixSoundtrack, the film's soundtrack()) is run once per segment [a, b) with
// the Web Audio API patched for that run: the context is only (b - a + tail) seconds long, every scheduled time is
// shifted back by a, only the sources that START inside [a, b) are started, and before rendering, every node that no
// started source feeds is disconnected (so it costs nothing). A cue that starts in a segment rings out in that
// segment's tail; the segments are overlap-added into the full mix. The graph is linear except the master bus
// (compressor, waveshaper), so the result matches a one-pass mix to within the master compressor's response. Segments
// are shared out over --pages browser pages that render at the same time.
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import path from 'node:path';
import fs from 'node:fs';

const args = process.argv.slice(2), opt = k => args.find(a => a.startsWith(`--${k}=`))?.split('=')[1];
const [page_, out] = args.filter(a => !a.startsWith('--'));
const SEG = +(opt('seg') ?? 30), TAIL = +(opt('tail') ?? 40), PAGES = +(opt('pages') ?? 2), PORT = +(opt('port') ?? 3041);
if (!page_ || !out) { console.error('usage: node film/scripts/export-soundtrack-fast.mjs <page.html> <out.wav> [--seg=30] [--tail=40] [--pages=2]'); process.exit(1); }

// runs in the page before the film loads: Web Audio patched to mix one segment at a time (inactive until __SEG.on)
function patchAudio() {
  const S = window.__SEG = { on: false, a: 0, b: 0, tail: 40, nodes: [], edges: new Map(), owner: new WeakMap(), started: new Set(), fullLength: 0, rate: 48000 };
  const OAC = window.OfflineAudioContext;
  function Patched(...a) {
    let o = a[0] && typeof a[0] === 'object' ? { ...a[0] } : { numberOfChannels: a[0], length: a[1], sampleRate: a[2] };
    if (S.on && o.length > o.sampleRate * 5) { S.fullLength = o.length; S.rate = o.sampleRate; o.length = Math.ceil((S.b - S.a + S.tail) * o.sampleRate); }
    return new OAC(o);
  }
  Patched.prototype = OAC.prototype; window.OfflineAudioContext = Patched;
  const shift = t => Math.max(0, t - S.a);
  const P = BaseAudioContext.prototype;
  for (const k of Object.getOwnPropertyNames(P)) {
    if (!k.startsWith('create') || typeof P[k] !== 'function' || k === 'createBuffer' || k === 'createPeriodicWave') continue;
    const f = P[k];
    P[k] = function (...a) {
      const n = f.apply(this, a);
      if (S.on && n instanceof AudioNode) { S.nodes.push(n); for (const key in n) { let v; try { v = n[key]; } catch { continue; } if (v instanceof AudioParam) S.owner.set(v, n); } }
      return n;
    };
  }
  const connect = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function (target, ...rest) {
    if (S.on) { const to = target instanceof AudioParam ? S.owner.get(target) : target; if (to) { if (!S.edges.has(this)) S.edges.set(this, []); S.edges.get(this).push(to); } }
    return connect.call(this, target, ...rest);
  };
  // AudioBufferSourceNode has its own start(when, offset, duration) on its prototype, shadowing the base class's: patch
  // every prototype that defines start/stop (a first version patched only the base and lost every sample-based sound)
  for (const proto of [AudioScheduledSourceNode.prototype, AudioBufferSourceNode.prototype, OscillatorNode.prototype, globalThis.ConstantSourceNode?.prototype].filter(Boolean)) {
    for (const [k, own] of [['start', Object.getOwnPropertyDescriptor(proto, 'start')], ['stop', Object.getOwnPropertyDescriptor(proto, 'stop')]]) {
      if (!own || typeof own.value !== 'function') continue;
      const f = own.value;
      proto[k] = k === 'start'
        ? function (when = 0, ...rest) { if (!S.on) return f.call(this, when, ...rest); if (when < S.a || when >= S.b) return; S.started.add(this); return f.call(this, when - S.a, ...rest); } // a source that starts in another segment is not started here
        : function (when = 0) { if (!S.on) return f.call(this, when); if (S.started.has(this)) return f.call(this, shift(when)); };
    }
  }
  const AP = AudioParam.prototype;
  for (const [k, ti] of [['setValueAtTime', 1], ['linearRampToValueAtTime', 1], ['exponentialRampToValueAtTime', 1], ['setTargetAtTime', 1], ['setValueCurveAtTime', 1], ['cancelScheduledValues', 0], ['cancelAndHoldAtTime', 0]]) {
    const f = AP[k]; if (!f) continue;
    AP[k] = function (...a) { if (S.on) { a[ti] = shift(a[ti]); try { return f.apply(this, a); } catch { return this; } } return f.apply(this, a); };
  }
  // before the render: keep only what a started source feeds; disconnect the rest so it costs nothing
  const render = OAC.prototype.startRendering;
  OAC.prototype.startRendering = function () {
    if (S.on) {
      const live = new Set(), stack = [...S.started];
      while (stack.length) { const n = stack.pop(); if (live.has(n)) continue; live.add(n); for (const m of S.edges.get(n) ?? []) stack.push(m); }
      let cut = 0; for (const n of S.nodes) if (!live.has(n)) { try { n.disconnect(); cut++; } catch { /* already */ } }
      S.report = { live: live.size, cut };
    }
    return render.call(this);
  };
  window.__mixSegment = async (a, b, tail) => {
    Object.assign(S, { on: true, a, b, tail, nodes: [], edges: new Map(), owner: new WeakMap(), started: new Set() });
    try {
      const r = await window.pilot.mixSoundtrack(), buf = r.buffer ?? r;
      const chans = [0, 1].map(c => buf.getChannelData(Math.min(c, buf.numberOfChannels - 1)));
      window.__segOut = chans;
      return { length: buf.length, rate: buf.sampleRate, fullLength: S.fullLength, ...S.report };
    } finally { S.on = false; S.nodes = []; S.edges = new Map(); S.started = new Set(); }
  };
  window.__segChunk = (c, off, n) => { const d = window.__segOut[c].subarray(off, off + n); let bin = ''; const u = new Uint8Array(d.buffer, d.byteOffset, d.byteLength); for (let i = 0; i < u.length; i += 32768) bin += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(bin); };
}

const server = await createServer({ configFile: false, root: path.resolve('.'), cacheDir: 'node_modules/.vite-film-soundtrack', optimizeDeps: { entries: [page_], include: ['three'], noDiscovery: true }, logLevel: 'warn', server: { host: '127.0.0.1', port: PORT, hmr: false, watch: { ignored: ['**/outputs/**'] } } });
let browser;
const T0 = Date.now(), secs = () => ((Date.now() - T0) / 1000).toFixed(0) + ' s';
try {
  await server.listen();
  browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--autoplay-policy=no-user-gesture-required'] });
  const open = async () => {
    const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
    page.on('pageerror', e => console.error('pageerror', e.message));
    await page.addInitScript(patchAudio);
    await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&samples=1`, { waitUntil: 'commit', timeout: 300000 });
    await page.waitForFunction(() => window.pilot?.ready && window.pilot?.mixSoundtrack, null, { timeout: 600000 });
    return page;
  };
  const pages = await Promise.all(Array.from({ length: PAGES }, open));
  console.log(`${PAGES} page(s) ready after ${secs()}`);
  const duration = await pages[0].evaluate(() => window.pilot.story.duration);
  const segs = []; for (let a = 0; a < duration; a += SEG) segs.push([a, Math.min(duration + .01, a + SEG)]);
  let mix = null, rate = 48000, done = 0;
  const run = async page => {
    while (segs.length) {
      const [a, b] = segs.shift(), t = Date.now();
      const info = await page.evaluate(([a, b, tail]) => window.__mixSegment(a, b, tail), [a, b, TAIL]);
      rate = info.rate; mix ??= [new Float32Array(info.fullLength), new Float32Array(info.fullLength)];
      const off = Math.round(a * rate), CH = 1 << 20;
      for (let c = 0; c < 2; c++) for (let o = 0; o < info.length; o += CH) {
        const n = Math.min(CH, info.length - o), b64 = await page.evaluate(([c, o, n]) => window.__segChunk(c, o, n), [c, o, n]);
        const f = new Float32Array(Buffer.from(b64, 'base64').buffer.slice(0));
        for (let i = 0; i < f.length && off + o + i < mix[c].length; i++) mix[c][off + o + i] += f[i];
      }
      done++; console.log(`segment ${a}-${b.toFixed(0)} s: ${info.live} live nodes, ${info.cut} cut, ${((Date.now() - t) / 1000).toFixed(1)} s (${done} done, ${secs()})`);
    }
  };
  await Promise.all(pages.map(run));
  const n = mix[0].length, pcm = Buffer.alloc(n * 4);
  for (let i = 0; i < n; i++) for (let c = 0; c < 2; c++) pcm.writeInt16LE(Math.round(Math.max(-1, Math.min(1, mix[c][i])) * 32767), (i * 2 + c) * 2);
  const hdr = Buffer.alloc(44);
  hdr.write('RIFF', 0); hdr.writeUInt32LE(36 + pcm.length, 4); hdr.write('WAVE', 8); hdr.write('fmt ', 12);
  hdr.writeUInt32LE(16, 16); hdr.writeUInt16LE(1, 20); hdr.writeUInt16LE(2, 22); hdr.writeUInt32LE(rate, 24);
  hdr.writeUInt32LE(rate * 4, 28); hdr.writeUInt16LE(4, 32); hdr.writeUInt16LE(16, 34); hdr.write('data', 36); hdr.writeUInt32LE(pcm.length, 40);
  fs.writeFileSync(out, Buffer.concat([hdr, pcm]));
  console.log(`wrote ${out}: ${(n / rate).toFixed(1)} s in ${secs()}`);
} finally { await browser?.close(); await server.close(); }
