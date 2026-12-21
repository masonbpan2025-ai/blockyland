// does the page start? prints console errors and page errors for up to 150 s: node film/scripts/on-bundle.mjs <bundle> src/cinema/broken-blocks/episode-2/clips/probe.mjs <page>
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
const [page_] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'warn', server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  page.on('pageerror', e => console.log('PAGEERROR', e.message.slice(0, 400)));
  page.on('console', m => { if (/error|warn|could not/i.test(m.type() + m.text())) console.log('CONSOLE', m.type(), m.text().slice(0, 1500)); });
  await page.goto(`${server.resolvedUrls.local[0]}${page_}?export&cine=off&physics=off`, { waitUntil: 'commit' });
  const ok = await page.waitForFunction(() => window.pilot?.ready, null, { timeout: 150000 }).then(() => true, () => false);
  console.log('READY', ok);
} finally { await browser.close(); await server.close(); }
