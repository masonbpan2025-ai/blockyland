// the cut on the chain, frame by frame (49-54 s): the blade (its grip to its tip) against Galen's head (Box3 of his head, metres), against the chain's middle link, and the wrists apart.
//   node film/scripts/on-bundle.mjs <bundle> src/cinema/broken-blocks/episode-2/clips/clip09/cut.mjs broken-blocks-ep2-clip09.html [from] [to]
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const [page_, from = '49.8', to = '52.2'] = process.argv.slice(2).filter(a => !a.startsWith('--')), Q = (process.argv.find(a => a.startsWith('--q=')) ?? '--q=').slice(4);   // --q=hz=.9&sh=.3: query tuning of the page
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  page.on('pageerror', e => console.log('PAGEERROR', e.message));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off${Q ? '&' + Q : ''}`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready && window.pilot?.debug, null, { timeout: 600000 });
  const out = await page.evaluate(([f, t]) => {
    const d = window.pilot.debug, B3 = window.pilot.THREE.Box3, V3 = window.pilot.THREE.Vector3, rows = [], sw = d.haldor.props.sword, tip = d.haldor.props.tip, a = new V3(), b = new V3(), p = new V3(), box = new B3(), m = new V3();
    let worstHead = { d: 9 }, nearChain = { d: 9 };
    for (let s = Math.round(f * 30); s <= Math.round(t * 30); s++) { const time = s / 30; d.poseAt(time); d.haldor.updateMatrixWorld(true); d.galen.updateMatrixWorld(true);
      sw.getWorldPosition(a); tip.getWorldPosition(b); box.setFromObject(d.galen.head); let dh = 9, dc = 9; const mid = d.links[4].position;
      for (let i = 0; i <= 24; i++) { p.lerpVectors(a, b, i / 24); dh = Math.min(dh, box.distanceToPoint(p)); dc = Math.min(dc, p.distanceTo(mid)); }
      const hl = d.handOf(d.galen, 'L'), hr = d.handOf(d.galen, 'R');
      rows.push([+time.toFixed(2), +dh.toFixed(2), +dc.toFixed(2), +hl.distanceTo(hr).toFixed(2), +a.y.toFixed(2), +b.y.toFixed(2), +mid.y.toFixed(2), 'x', +a.x.toFixed(2), +b.x.toFixed(2), +mid.x.toFixed(2), +box.max.x.toFixed(2), +box.min.y.toFixed(2), 'H', +d.haldor.position.x.toFixed(2), 'G', +d.galen.position.x.toFixed(2), 'z', +a.z.toFixed(2), +b.z.toFixed(2), +mid.z.toFixed(2)]);
      if (dh < worstHead.d) worstHead = { d: +dh.toFixed(3), t: +time.toFixed(2) }; if (dc < nearChain.d) nearChain = { d: +dc.toFixed(3), t: +time.toFixed(2) }; }
    d.poseAt(50.0); const bx = new B3().setFromObject(d.galen.head), hc = d.headOf(d.galen); return { worstHead, nearChain, rows, hb: { min: bx.min.toArray().map(v => +v.toFixed(2)), max: bx.max.toArray().map(v => +v.toFixed(2)), center: hc.toArray().map(v => +v.toFixed(2)) } };
  }, [Number(from), Number(to)]);
  console.log('headBox', JSON.stringify(out.hb));
  console.log('worstHead', JSON.stringify(out.worstHead), 'nearChain', JSON.stringify(out.nearChain));
  console.log('t  bladeToHead  bladeToChain  wristsApart  gripY tipY chainY');
  out.rows.forEach((r, i) => { if (true) console.log(r.join('  ')); });
} finally { await browser.close(); await server.close(); }
