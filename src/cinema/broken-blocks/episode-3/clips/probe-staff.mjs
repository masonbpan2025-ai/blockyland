// probe: Vira's staff axis vs her left arm: onb.ps1 <n> ../probe-staff.mjs <t,t> <sub>   (clip 13 or 14)
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const [page_, spec = '51', outDir = 'x'] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const SEQ = spec.split(',').map(Number);
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen(); const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 480, height: 270 } });
  page.on('pageerror', e => console.log('[pageerror]', String(e.stack || e).slice(0, 600)));
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 1200000 });
  const out = await page.evaluate(async SEQ => { const d = window.pilot.debug, rows = []; const f3 = v => [v.x, v.y, v.z].map(n => n.toFixed(2)).join(',');
    const vira = d.vira ?? (d.cast ?? window.pilot.cast ?? []).find(f => f.name === 'vira'); if (!vira) return ['no vira ' + Object.keys(d).join(' ')];
    const st = vira.props.staff, hand = st.parent;
    const chain = []; for (let o = hand; o && o !== vira; o = o.parent) chain.push(o.name || o.type);
    rows.push('staff parent chain: ' + chain.join(' < ') + ' ; hold ' + st.userData.hold + ' ; staff scale ' + f3(st.getWorldScale(new st.position.constructor())));
    for (const t of SEQ) { await window.pilot.poster(t); vira.updateMatrixWorld(true);
      const V = st.position.constructor, P = st.getWorldPosition(new V()), top = st.localToWorld(new V(0, 1.56, 0)), bot = st.localToWorld(new V(0, -.37, 0));
      const hp = hand.getWorldPosition(new V()); const arm = []; for (let o = hand.parent; o && o !== vira; o = o.parent) arm.push((o.name || o.type) + '@' + f3(o.getWorldPosition(new V())));
      rows.push(`t ${t} fist ${f3(hp)} staff origin ${f3(P)} bottom ${f3(bot)} top ${f3(top)} axis-up-dot ${((top.y - bot.y) / top.distanceTo(bot)).toFixed(2)}`, '  arm chain: ' + arm.join(' | ')); }
    return rows; }, SEQ);
  console.log(out.join('\n'));
} finally { await browser.close(); await server.close(); }
