// a still of one cast figure's page view: node castcard.mjs <cast.html> <name> <out.png>
import { chromium } from '@playwright/test';
import path from 'node:path';
const [file, name, out] = process.argv.slice(2);
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 1500, height: 900 } });
  await page.goto('file:///' + path.resolve(file).split(path.sep).join('/'));
  await page.waitForTimeout(20000);
  await page.getByText(name, { exact: false }).first().click();
  await page.waitForTimeout(4000);
  await page.screenshot({ path: out });
} finally { await browser.close(); }
