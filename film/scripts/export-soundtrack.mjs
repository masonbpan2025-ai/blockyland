// Render a film's soundtrack once (window.pilot.buildAudio, the film's own soundtrack()) and save it as a 16-bit stereo
// WAV, moved out of the page in chunks. Only when the user asks for sound in Theater Mode (film/guides/THEATER_MODE.md):
// pass the WAV to build-theater.mjs with --audio. A 10-minute film takes about 10 minutes and a few hundred MB, so run
// it in your own terminal.   node film/scripts/export-soundtrack.mjs <page.html> <out.wav>
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import path from 'node:path';
import fs from 'node:fs';

const [page_, out] = process.argv.slice(2);
const server = await createServer({ configFile: false, root: path.resolve('.'), cacheDir: 'node_modules/.vite-film-keyframes', optimizeDeps: { entries: [page_], include: ['three'], noDiscovery: true }, logLevel: 'warn', server: { host: '127.0.0.1', port: 3027, hmr: false, watch: { ignored: ['**/outputs/**'] } } });
let browser;
try {
  await server.listen();
  browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage({ viewport: { width: 1360, height: 960 } });
  page.on('pageerror', e => console.error('pageerror', e.message));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&samples=1`, { waitUntil: 'commit', timeout: 300000 });
  await page.waitForFunction(() => window.pilot?.ready && window.pilot?.buildAudio, null, { timeout: 600000 });
  const t0 = Date.now();
  const info = await page.evaluate(async () => {
    const b = await window.pilot.buildAudio();
    const n = b.length, ch = Math.min(2, b.numberOfChannels), L = b.getChannelData(0), R = b.getChannelData(ch - 1);
    const pcm = new Int16Array(n * 2);
    for (let i = 0; i < n; i++) { pcm[2 * i] = Math.max(-1, Math.min(1, L[i])) * 32767; pcm[2 * i + 1] = Math.max(-1, Math.min(1, R[i])) * 32767; }
    window.__pcm = new Uint8Array(pcm.buffer);
    return { rate: b.sampleRate, bytes: window.__pcm.length, seconds: n / b.sampleRate };
  });
  console.log('audio built in', ((Date.now() - t0) / 1000).toFixed(1), 's:', info);
  const CH = 6 * 1024 * 1024, parts = [];
  for (let off = 0; off < info.bytes; off += CH) {
    const b64 = await page.evaluate(([o, c]) => { const s = window.__pcm.subarray(o, o + c); let bin = ''; for (let i = 0; i < s.length; i += 32768) bin += String.fromCharCode.apply(null, s.subarray(i, i + 32768)); return btoa(bin); }, [off, CH]);
    parts.push(Buffer.from(b64, 'base64'));
  }
  const data = Buffer.concat(parts), hdr = Buffer.alloc(44);
  hdr.write('RIFF', 0); hdr.writeUInt32LE(36 + data.length, 4); hdr.write('WAVE', 8); hdr.write('fmt ', 12);
  hdr.writeUInt32LE(16, 16); hdr.writeUInt16LE(1, 20); hdr.writeUInt16LE(2, 22); hdr.writeUInt32LE(info.rate, 24);
  hdr.writeUInt32LE(info.rate * 4, 28); hdr.writeUInt16LE(4, 32); hdr.writeUInt16LE(16, 34); hdr.write('data', 36); hdr.writeUInt32LE(data.length, 40);
  fs.writeFileSync(out, Buffer.concat([hdr, data]));
  console.log('wrote', out, (data.length / 1e6).toFixed(1), 'MB');
} finally { await browser?.close(); await server.close(); }
